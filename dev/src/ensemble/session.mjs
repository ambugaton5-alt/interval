// A session in time. Events go in only when they happen; notes come out only just
// before they sound. The same history always gives the same playing.
import { T, mod, low, rng, nameIn } from './theory.mjs';
import { rehearse } from './ensemble.mjs';
import { Performer } from './feel.mjs';
import { Ear } from './ear.mjs';
import { Partner } from './partner.mjs';
import { likeness, realise, move, abstract } from './idea.mjs';
import { limbs, sing } from './players.mjs'; import { holds } from './choices.mjs';

export const STEP = T / 24; // decisions happen on this grid, whatever the caller's timing
const SR = 48000, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** A performance that was worked out beforehand, soloist included. */
function* ready(score) { yield { score, sec: score.sections[0], bars: [score.tl.bars[0]], u: 0 }; return score; }
export class Session {
  /** mode: off · short · twos · fours · duet · open. band: whether everyone answers, not just the partner. */
  constructor({ song, mode = 'off', band = true, seed = 1, horizon = .15, backingHorizon = horizon, meet = true, initiate = true, memory = true, reflex = true, instrument = 'lead', partner = true, id = 1e6, start = 0, given = null }) {
    Object.assign(this, { mode, full: band, seed, horizonMs: horizon * 1000, meet, initiate, useMemory: memory, reflex, now: 0, inbox: [], out: [], log: [], id, sent: {}, tag: 0, plan: null, busyUntil: -1, guess: null, offer: null, mood: { e: null }, shared: [], miss: 0, trust: [] });
    this.gen = given ? ready(given) : rehearse({ ...song, seed }); const f = this.gen.next(); this.score = f.value.score; this.cur = f.value; this.done = false; this.score.heard = () => this.themes(); this.perf = new Performer(this.score, { id }); this.perf.hear(this.score.tracks.drums); this.clock = this.perf.ck; this.heardDrums = this.score.tracks.drums.length; this.bpm = this.score.bpm; this.at = this.score.tl.at; this.bars = this.score.tl.barAt;
    this.ear = new Ear({ bpm: this.bpm, at: this.at, band: t => this.bandNear(t) }); this.partner = new Partner({ score: this.score, seed, style: this.score.styleObj, key: this.score.chart.key, instrument }); this.ptr = {}; this.fed = {}; this.liveWindow = this.ear.ms(horizon * 1000);
    this.backingWindow = this.perf.line && backingHorizon > horizon ? this.ear.ms(backingHorizon * 1000) : this.liveWindow;
    this.partnerOn = partner; this.lastTurn = -1; this.quiet = 0; this.mine = []; this.begin = 0; this.limit = Infinity; if (start > 0) this.jump(start); else this.now = -Math.ceil(this.hz / STEP) * STEP;
    // A new key may already be queued a bar ahead. Write its opening unit
    // now, before the first deadline. A listening session needs the ear first.
    if (this.perf.line && !given && mode === 'off') this.prepare(this.now);
  }
  // A backing part can be scheduled further ahead. Even a mid-song switch
  // to listening returns immediately to the short response window.
  get hz() { return this.mode === 'off' ? this.backingWindow : this.liveWindow; }
  /** Begin somewhere else. Everything before that point is worked out but not played. */
  jump(to) {
    while (!this.done) { const b = this.cur.bars.at(-1); if (b.at + b.len > to) break; const r = this.gen.next(null); if (r.done) this.done = true; else this.cur = r.value; }
    for (const [k, L] of Object.entries(this.score.tracks)) { L.sort((a, b) => a.t - b.t || (a.m || 0) - (b.m || 0)); const i = L.findIndex(n => n.t >= to); this.ptr[k] = i < 0 ? L.length : i; }
    this.perf.hear(this.score.tracks.drums); this.heardDrums = this.score.tracks.drums.length; this.begin = to; this.now = Math.floor((to - this.hz) / STEP) * STEP;
  }
  /** Take over from another session at a bar line, with everything it heard and remembers. `d` moves its clock onto this one. */
  adopt(p, d = 0) {
    const E = p.ear, seen = new Set(); this.ear = E; E.bpm = this.bpm; E.at = this.at; E.band = t => this.bandNear(t); if (d) { for (const n of [...E.notes, ...E.phrase, ...E.open.values()]) if (!seen.has(n)) { seen.add(n); n.t += d; if (n.off != null) n.off += d; } E.starts = E.starts.map(t => t + d); E.last += d; E.lastOff += d; }
    this.trust = p.trust; Object.assign(this.partner, { memory: p.partner.memory, said: p.partner.said, n: p.partner.n, run: p.partner.run }); this.inbox = p.inbox.map(e => ({ ...e, t: e.t + d, seen: e.seen == null ? undefined : e.seen + d }));
    for (const k of ['mode', 'full', 'meet', 'initiate', 'useMemory', 'reflex', 'log', 'tag', 'mood', 'rise', 'touch', 'shared', 'miss', 'quiet', 'partnerOn', 'recallOn', 'offerOn', 'built']) if (p[k] !== undefined) this[k] = p[k]; this.partner.instrument = p.partner.instrument;
    this.busyUntil = p.busyUntil + d; if (p.lastOffer != null) this.lastOffer = p.lastOffer + d; if (p.plan && !d && p.score.chart.key.pc === this.score.chart.key.pc) { this.plan = p.plan; this.mine = p.mine; }
  }
  ticks(sec) { return sec * this.bpm / 60 * T; }
  secs(t) { return t / T * 60 / this.bpm; }
  feed(e) { this.inbox.push(e); }
  /** Move time forward. Returns only what was decided on the way. */
  advance(to) {
    const from = this.out.length, due = e => e.seen ?? e.t;
    for (;;) {
      this.inbox.sort((a, b) => due(a) - due(b)); const e = this.inbox[0], next = (Math.floor(this.now / STEP + 1e-6) + 1) * STEP;
      // A returning attack is heard when it arrives. It does not wait for the next decision.
      if (e && due(e) < next && due(e) <= to) { this.now = Math.max(this.now, due(e)); this.listen(this.inbox.shift()); continue; }
      if (next > to + 1e-6) break; this.now = next; while (this.inbox.length && due(this.inbox[0]) <= next) this.listen(this.inbox.shift()); this.step(next);
    }
    return this.out.slice(from);
  }
  say(o) { this.out.push({ at: this.now, ...o }); }
  bandNear(t) { const w = this.ear?.ms(38) ?? 80, r = []; for (const [ch, L] of Object.entries(this.score.tracks)) if (ch !== 'drums') for (let i = (this.ptr[ch] || 0) - 1; i >= 0 && i > (this.ptr[ch] || 0) - 24; i--) if (Math.abs(L[i].t - t) < w) r.push(L[i].m); for (const n of this.mine) if (Math.abs(n.t - t) < w) r.push(n.m); return r; }

  // ─── hearing ────────────────────────────────────────────────────────────
  listen(e) {
    const what = this.ear.hear(e);
    if (what === 'yield' && this.reflex) { this.withdraw('you came back in'); this.quiet = 0; if (this.guess && Math.abs(e.t - this.guess.t) > this.ear.ms(60)) this.follow(e); else if (this.guess) this.guess.met = e.t; }
    if (what === 'lost') this.withdraw('the input went away');
    if (e.k === 'pitch' && this.meet && this.full && this.mode !== 'off') this.expect();
  }
  withdraw(why) {
    if (!this.plan) return; const p = this.plan; this.plan = null; const kept = p.notes.filter(n => n.t <= this.now), left = p.notes.length - kept.length;
    this.say({ k: 'withdraw', tag: p.tag, ch: p.ch, why, unsaid: left }); for (const n of kept) if (n.t + n.d > this.now) n.d = this.now - n.t; this.mine = this.mine.filter(n => n.t <= this.now); this.keep(p, kept, true); this.log.push({ k: 'withdraw', t: this.now, bar: this.bars(this.now).i, why, unsaid: left }); this.busyUntil = this.now; p.entry.cut = left > 0;
    if (p.kind === 'offer' && this.offer) { const all = p.notes.filter(n => !n.under).length, got = kept.filter(n => !n.under && n.d >= this.ear.ms(60)).length; if (got < 3 || got < all * .7) { this.offer.entry.result = 'you came in before you could have heard it'; this.offer = null; } }
  }
  /** Only what sounded becomes history. */
  keep(p, notes, cut) { const real = notes.filter(n => !n.under && n.d >= this.ear.ms(60)); if (!real.length) return; if (!cut || real.length > 1) { this.partner.said.push({ kind: p.kind, notes: real, bar: this.bars(real[0].t).i }); if (this.partner.said.length > 8) this.partner.said.shift(); } if (this.useMemory && !cut) this.partner.memory.add(real, 'partner', this.bars(real[0].t).i); if (p.from) p.from.used++; }

  // ─── one decision step ──────────────────────────────────────────────────
  prepare(t) {
    const c = this.cur;
    if (!this.done && t >= c.bars[0].at - 2 * T) { const m = this.feel(t, c); let r = this.gen.next(m); while (!r.done && r.value.bars === c.bars && t >= c.bars[0].at - this.hz - T / 2) r = this.gen.next(m); /* a long section is worked out in small pieces while there is time, and finished at once when there isn't */ if (r.done) { this.done = true; for (const k in this.score.tracks) this.ptr[k] ??= 0; } else this.cur = r.value; const Y = this.score.ledger.filter(l => ['unison', 'tune'].includes(l.kind) && l.from && !l.told); for (const l of Y) { l.told = true; (this.built ||= new Map()).set(l.from, (this.built.get(l.from) || 0) + 1); const s = this.score.sections[l.sec]; this.log.push({ k: 'yours', t: this.now, bar: s.from, heard: l.heard, way: l.way, same: l.same, said: l.said, by: l.by, why: `${l.way === 'unison' ? 'your phrase, hit by everyone where ours ends' : `your idea, sung by the ${{ lead: 'lead', gtr2: 'second guitar', keys: 'keys', keys2: 'second keys' }[l.by] || 'band'}`}, from what you played in bar ${l.heard + 1}` }); } const D = this.score.tracks.drums; this.perf.hear(D.slice(Math.max(0, this.heardDrums - 80))); this.heardDrums = D.length; }
  }
  step(t) {
    this.ear.settle(t); for (const P of this.ear.done.splice(0)) this.remember(P, t);
    this.prepare(t);
    if (this.plan && t >= this.plan.end) { this.keep(this.plan, this.plan.notes, false); this.plan = null; this.mine = []; }
    if (this.guess) this.waiting(t); if (this.guess && t > this.guess.t + this.ear.ms(90)) this.judge();
    if (this.mode !== 'off' && this.partnerOn && !this.plan) this.think(t);
    this.commitBand(t); this.commitPlan(t);
  }

  /** What the band takes from the way you are playing. Four separate facts, four separate results. */
  feel(t, unit) {
    if (this.mode === 'off') return null; const s = this.ear.state(t); if (!s.playing && !((this.rise || 0) > .12)) { this.rise = 0; this.touch = 1; this.mood = { e: null }; return null; } const sec = unit.sec, was = this.mood; let e = sec.e, why = null; const loud = s.playing ? clamp((s.loud - .62) * .9, -.18, .18) : 0; this.touch = 1 + loud * .5; // louder: touch only
    if (s.build > .3) { this.rise = clamp((this.rise || 0) + s.build * .16, 0, .34); why = 'you were building'; } else if (s.build < -.3 || !s.playing) this.rise = Math.max(0, (this.rise || 0) - .12); e = clamp(e + (this.rise || 0), .15, 1); const far = this.score.people && holds(this.score.taste?.hears, this.score.styleObj.id) ? this.ear.stand(t) : null; if (far?.sure && Math.abs(far.stand) > .2) { const to = clamp(.55 + .42 * far.stand, .15, .98); e += (to - e) * Math.min(.85, Math.abs(far.stand) * 1.25) * far.sure; why ||= far.stand > 0 ? 'you were at the top of your playing' : 'you had come right down'; }
    if (was.e != null) e = clamp(e, was.e - .22, was.e + .24);
    const space = clamp(this.score.controls.space + (s.density > 2.2 ? .25 : s.pace && s.pace < .3 ? .2 : 0), 0, 1); // faster: the comping thins
    this.mood = { e, playing: s.playing, space, why, s, ...(far?.sure ? { stand: far.stand, sure: far.sure } : {}) }; if (why || space !== was.space) this.log.push({ k: 'mood', t, bar: unit.bars[0].i, e: +e.toFixed(2), space: +space.toFixed(2), touch: +this.touch.toFixed(2), why: why || (space > this.score.controls.space ? 'you were playing faster, so we thinned out' : 'back to where we were'), heard: { loud: +s.loud.toFixed(2), pace: +s.pace.toFixed(2), density: +s.density.toFixed(2), build: +s.build.toFixed(2) } }); return this.mood;
  }

  // ─── turns ──────────────────────────────────────────────────────────────
  grid(t) { const n = { twos: 2, fours: 4 }[this.mode], B = this.bars(t), s = B.sec, k = Math.floor(B.n / n), a = this.score.tl.bars[s.from + k * n], z = this.score.tl.bars[Math.min(s.from + s.n, s.from + (k + 1) * n) - 1]; return { mine: k % 2 === 1, a: a.at, z: z.at + z.len, id: s.i + ':' + k }; }
  /** Where the player is likely to want the floor back. */
  entrance(call, t) {
    const S = this.ear.starts, m = this.score.chart.m.len, B = this.bars(call[0].t), s = B.sec, unit = 2; let by = this.score.tl.bars[Math.min(s.from + s.n, s.from + (Math.floor(B.n / unit) + 1) * unit) - 1]; by = by.at + by.len;
    if (S.length >= 3) { const gaps = S.slice(1).map((x, i) => Math.round((x - S[i]) / m)), g = gaps.slice(-3); if (g.every(x => x === g[0]) && g[0] >= 1 && g[0] <= 8) { const q = S.at(-1) + g[0] * m; if (q > t + T) by = q; } }
    while (by < t + T * 1.1) by += m; return Math.min(by, this.score.len);
  }
  /** What a new section may be built on: the ideas of yours most worth coming back to, none more than twice. */
  themes() { if (this.mode === 'off' || !this.useMemory || !this.full) return []; const U = this.built ||= new Map(); return this.partner.memory.themes([...U].filter(([, n]) => n > 1).map(([id]) => id)).filter(t => t.v >= .4).map(t => ({ ...t, used: U.get(t.id) || 0 })); }
  /** Put a phrase away, tidied to the grid. It happens at every breath, whether or not anybody answers. */
  remember(P, t) { if (this.mode === 'off' || !this.useMemory) return null; const h = T / (this.score.styleObj.grid === 3 || this.score.chart.m.comp ? 6 : 8), N = P.filter(n => n.m != null).map(n => ({ t: Math.round(n.t / h) * h, d: Math.max(60, (n.off ?? t) - n.t), m: n.m, v: n.v })); return N.length > 1 ? this.partner.memory.add(N, 'you', this.bars(P[0].t).i) : null; }
  think(t) {
    if (t < this.busyUntil) return; const trade = this.mode === 'twos' || this.mode === 'fours'; let call = null, win = null, turn = null;
    if (trade) {
      const g = this.grid(t + T * .5); if (!g.mine || g.id === this.lastTurn) return; if (this.ear.holding && t < g.a + T * .25) return; if (this.ear.holding) { this.lastTurn = g.id; this.log.push({ k: 'defer', t, bar: this.bars(t).i, why: 'you were still holding a note' }); return; }
      if (t < g.a - T * .5) return; this.lastTurn = g.id; call = this.ear.take(); if (!this.ear.on) return; win = { start: g.a, end: g.z };
      if (!call.length) { this.silentTurn(t, win); return; }
    } else {
      this.ear.give = { duet: .15, open: .15 }[this.mode] ?? .35; turn = this.ear.turn(t); if (!turn?.over) { if (this.mode === 'open' || this.mode === 'duet') this.idle(t); return; } call = this.ear.take(); win = { start: t + this.ear.ms(60), end: Math.min(this.entrance(call, t), t + turn.room * T + T * .5) };
    }
    this.quiet = 0; const U = T / (this.score.styleObj.grid === 3 || this.score.chart.m.comp ? 3 : 4); win.start = Math.max(win.start, Math.ceil((t + this.hz * .5) / U) * U); win.start = Math.ceil(win.start / U) * U;
    const notes = call.filter(n => n.m != null).map(n => ({ t: n.t, d: Math.max(60, (n.off ?? t) - n.t), m: n.m, v: n.v })), bar = this.bars(call[0].t).i, tidy = notes.map(n => ({ ...n, t: Math.round(n.t / (U / 2)) * (U / 2) }));
    const item = this.remember(this.ear.fresh.length ? this.ear.fresh : call, t); if (this.offer) this.pickedUp(tidy, bar);
    const list = this.partner.consider(notes, win, { at: this.at, next: this.score.tl.next, bars: this.bars, state: this.ear.state(t) }), pick = list[0], loud = call.reduce((s, n) => s + n.v, 0) / call.length;
    const entry = { k: 'reply', t, bar: this.bars(t).i, heard: notes.map(n => ({ n: this.name(n.m, n.t), beat: +((n.t - this.bars(n.t).at) / T + 1).toFixed(2), len: +(n.d / T).toFixed(2), v: +n.v.toFixed(2) })), why: turn?.why || [], room: [win.start, win.end], options: this.best(list), chose: pick.kind, how: pick.how, land: pick.land, memory: item?.id || null, from: pick.from?.id || null }; this.log.push(entry);
    if (!pick.notes.length) { this.partner.run = 0; this.busyUntil = t + T; return; } this.partner.run++; this.start(pick, { loud, entry });
  }
  best(list) { const seen = new Set(), o = []; for (const c of list) { if (seen.has(c.kind)) continue; seen.add(c.kind); o.push({ kind: c.kind, v: +c.v.toFixed(2), how: c.how || c.why || '', notes: c.notes.map(n => this.name(n.m, n.t)).join(' '), parts: c.parts }); } return o; }
  name(m, t) { return nameIn(this.at(t).c, this.score.chart.key, m) + (Math.floor(m / 12) - 1); }
  start(pick, { loud = .6, entry = {}, tag = null }) {
    const ns = this.partner.voice(pick, { loud, at: this.at }), p = { kind: pick.kind, from: pick.from, notes: ns, ch: pick.instrument === 'keys' ? 'keys' : 'lead', tag: tag || 'reply' + ++this.tag, end: Math.max(...ns.map(n => n.t + n.d)), entry, i: 0 }; entry.said = pick.notes.map(n => this.name(n.m, n.t)).join(' '); entry.at = pick.notes[0].t; this.plan = p; this.mine = ns; this.busyUntil = p.end;
    if (pick.punch && this.full) this.catch(pick.notes.at(-1).t, p.tag, .8, 'you leaned on your last note, so we lean on ours');
  }
  /** The band lands on a note with somebody. */
  catch(t, tag, v, why) {
    const C = this.at(t).c, st = this.score.styleObj, L = [{ ch: 'drums', lane: 'K', v: .92 * v + .06, d: T }, { ch: 'drums', lane: this.mood.e > .6 ? 'C' : 'O', v: .62 * v, d: T * (this.mood.e > .6 ? 2 : .4) }]; if (!C.nc) { const [lo] = st.bass.range; let m = lo; while (mod(m) !== low(C)) m++; L.push({ ch: 'bass', m, v: .9 * v, d: T * .9 }); }
    this.log.push({ k: 'catch', t: this.now, bar: this.bars(t).i, why }); this.extra ||= []; this.extra.push(...L.map(n => ({ ...n, t, tag, catch: 1 })));
  }

  // ─── landing with the player, not after them ─────────────────────────────
  /** If this is an idea you have played before, we may know where it ends. Every time you have
   *  started this way is a vote. The first guesses are silent: the band only plays one once its guesses about you have been right. */
  expect() {
    if (this.guess) return; const P = this.ear.phrase.filter(n => n.m != null); if (P.length < 2) return; const o = P[0].t, tol = T * .16, votes = [], dir = (a, b) => Math.sign(a - b);
    for (const it of this.partner.memory.items) if (it.who === 'you') for (const w of it.runs) if (w.on.length >= P.length && P.every((n, i) => Math.abs(n.t - o - w.on[i]) < tol && (i === 0 || dir(n.m, P[i - 1].m) === dir(w.m[i], w.m[i - 1])) && (P.length > 2 || n.m === P[0].m || n.m - P[0].m === w.m[i] - w.m[0]))) votes.push({ it, w, at: w.on.at(-1), done: w.on.length === P.length });
    const go = votes.filter(v => !v.done && v.w.last >= T * .8); if (go.length < 2) return; const mid = go.map(v => v.at).sort((a, b) => a - b)[go.length >> 1], yes = go.filter(v => Math.abs(v.at - mid) < T * .12);
    if (yes.length < 2 || yes.length / votes.length < .8) return;
    const at = o + yes.reduce((a, v) => a + v.at, 0) / yes.length, U = T / (this.score.styleObj.grid === 3 ? 3 : 4), t = Math.round(at / U) * U; if (t - this.now < this.hz || t - this.now > T * 2.5) return;
    const w = yes.at(-1).w; this.guess = { t, item: yes[0].it.id, tag: 'meet' + ++this.tag, want: w.on.slice(P.length).map(x => o + x) }; const R = this.trust.slice(-5), sure = R.length > 1 && R.filter(Boolean).length / R.length >= .8;
    if (sure) { this.catch(t, this.guess.tag, .85, 'you have played this before, so we land with you'); this.guess.log = this.log.at(-1); } else { this.guess.silent = true; this.log.push(this.guess.log = { k: 'silent guess', t: this.now, bar: this.bars(t).i }); } this.guess.log.votes = [yes.length, votes.length];
  }
  follow(e) { const g = this.guess; if (g.want.some(w => Math.abs(w - e.t) < T * .18)) return; this.dropGuess('you took it somewhere else'); }
  /** A note on the way there never came, so the ending may not come either. */
  waiting(now) { const g = this.guess, d = this.ear.ms(80); for (const w of g.want.slice(0, -1)) if (now > w + d && w > g.t - T * 4 && !this.ear.notes.some(n => Math.abs(n.t - w) < T * .18)) return this.dropGuess('you stopped short'); }
  dropGuess(why) { const g = this.guess; this.guess = null; this.trust.push(false); g.log.result = 'called off: ' + why; if (g.silent) return; const n = (this.extra || []).filter(x => x.tag === g.tag && x.t > this.now).length; this.extra = (this.extra || []).filter(x => x.tag !== g.tag); this.say({ k: 'withdraw', tag: g.tag, why, unsaid: n }); }
  judge() { const g = this.guess, hit = this.ear.notes.some(n => Math.abs(n.t - g.t) < this.ear.ms(70) && n.kind !== 'false'); g.log.result = hit ? 'together' : 'alone'; this.trust.push(hit); this.guess = null; }

  // ─── offering something ─────────────────────────────────────────────────
  silentTurn(t, win) { this.quiet++; this.log.push({ k: 'silent turn', t, bar: this.bars(t).i, n: this.quiet }); if (this.quiet === 1) return; this.propose(win, 'your turn was empty twice'); }
  idle(t) { const q = t - Math.max(this.ear.lastOff, this.lastOffer ?? 0, 0), B = this.bars(t); if (this.offer && t > this.offer.until) { this.offer.entry.result = 'nobody took it up, so we left it'; this.log.push({ k: 'dropped', t, bar: B.i }); this.offer = null; this.miss++; if (this.miss > 1) this.initiate = false; } if (!this.initiate || ['intro', 'end', 'stop'].includes(B.sec.role) || this.ear.holding || t !== B.at + B.len - T || q < this.score.chart.m.len * 3.5 || this.offer) return; const n = this.score.tl.bars[B.i + 1] || B; this.propose({ start: n.at, end: Math.min(this.score.len, n.at + n.len * 2) }, 'you left it open'); }
  propose(win, why) {
    if (!this.useMemory && !this.score.hook) return; const mem = this.partner.memory.items.filter(i => i.who === 'you').sort((a, b) => this.partner.memory.worth(b) - this.partner.memory.worth(a))[0], src = mem ? { ...mem.idea, how: 'your idea from bar ' + (mem.first + 1) } : { ...this.score.hook, how: 'the tune' }, U = T / (this.score.styleObj.grid === 3 ? 3 : 4);
    let N = src.notes.map(n => ({ ...n, t: n.t - src.notes[0].t })).filter(n => n.t < win.end - win.start - T); if (N.length < 2) return; const s = Math.ceil(Math.max(win.start, this.now + this.hz) / U) * U, ns = realise({ notes: N.map(n => ({ ...n, t: n.t + s, a: .66 })) }, t => this.at(Math.min(t, this.score.len - 1)).c, this.score.chart.key, { lo: 57, hi: 79, start: 67, kind: this.score.styleObj.palette, keep: .75 }); const entry = { k: 'offer', t: this.now, bar: this.bars(s).i, why, how: src.how }; this.log.push(entry);
    this.start({ kind: 'offer', notes: ns, instrument: this.offerOn || 'keys', from: mem || null }, { loud: .6, entry }); this.offer = { notes: ns, bar: this.bars(s).i, entry, until: s + this.score.chart.m.len * 6, idea: abstract(ns.map(n => ({ ...n, a: .7 }))) }; this.lastOffer = s;
  }
  pickedUp(notes, bar) { const o = this.offer; this.offer = null; const k = notes.length < 2 ? 0 : likeness(o.notes, notes); o.entry.answer = +k.toFixed(2); const yes = k >= .7; o.entry.result = yes ? 'you picked it up, so we built on it' : 'you went elsewhere, so we let it go'; this.log.push({ k: yes ? 'built' : 'dropped', t: this.now, bar, like: +k.toFixed(2) }); if (yes) { this.shared.push({ idea: o.idea, bar }); this.riffUntil = this.now + this.score.chart.m.len * 4; this.together(o.idea); } else this.initiate = this.miss++ < 2; }
  /** When an offer is taken up, bass and keys carry its rhythm for four bars. */
  together(idea) { const m = this.score.chart.m.len, s = Math.ceil((this.now + T) / m) * m, end = Math.min(s + 2 * Math.max(m, idea.len), this.score.len); this.figure = { s, end }; this.extra ||= []; for (let a = s; a < end; a += Math.max(m, idea.len)) for (const n of idea.notes) { const t = a + n.t - idea.notes[0].t; if (t >= end) continue; const C = this.at(t).c; if (C.nc) continue; let b = this.score.styleObj.bass.range[0]; while (mod(b) !== low(C)) b++; this.extra.push({ ch: 'bass', t, d: Math.min(n.d, T), m: b, v: .84, tag: 'built', catch: 1 }, { ch: 'drums', lane: 'K', t, v: .86, d: T, tag: 'built', catch: 1 }); } }

  /** Duet: one chord player and the bass keep time. Everyone else sits down. */
  pair(ch) { this.duo ||= ['keys', 'gtr', 'gtr2', 'keys2'].find(w => this.score.styleObj[w]) || 'gtr'; return ch === 'bass' || ch === this.duo || ch === 'lead' && this.score.styleObj.hook.by === 'lead'; }
  /** You are holding a note. Nobody puts a chord note a half step away from it. */
  rubs(ch, n) {
    if (this.mode === 'off' || !['keys', 'keys2', 'gtr', 'gtr2'].includes(ch) || n.m == null) return false; const h = this.ear.holding; if (!h || h.m == null || this.now - h.t < T * .45 || Math.abs(n.m - h.m) > 14 || ![1, 11].includes(mod(n.m - h.m))) return false;
    if (h.kept !== true) { h.kept = true; this.log.push({ k: 'made room', t: this.now, bar: this.bars(n.t).i, why: `you held ${this.name(h.m, h.t)}, so we left out ${this.name(n.m, n.t)}` }); } return true;
  }

  // The instrument answering a live player already has the floor. Do not
  // schedule the written exchange over it or a confirmed note from the ear.
  occupied(n) {
    if (this.mode === 'off' || this.score.taste?.line !== 'exchange' || (n.role !== 'solo' && n.by !== 'answer')) return false;
    return this.mood.playing || this.ear.holding?.kind === 'note' ||
      this.plan?.notes.some(q => q.t < n.t + n.d && q.t + q.d > n.t);
  }

  // ─── commitment ─────────────────────────────────────────────────────────
  event(n, ch, tag) {
    const listening = this.mode !== 'off';
    return this.perf.note(ch, n, { tag, touch: !listening || ch === 'lead' ? 1 : this.touch || 1,
      player: listening && this.perf.line ? this.ear.holding : null, reply: listening ? this.plan : null });
  }
  commitBand(t) {
    const lim = t + this.hz, notes = [], ready = this.done ? Infinity : this.cur.bars[0].at, ex = this.extra?.length ? this.extra.filter(n => n.t <= lim) : null; if (ex) this.extra = this.extra.filter(n => n.t > lim);
    // The first event can read the whole band, including notes appended by another hand.
    if (this.sorted !== this.cur) for (const L of Object.values(this.score.tracks)) L.sort((a, b) => a.t - b.t || (a.m || 0) - (b.m || 0));
    for (const [ch, L] of Object.entries(this.score.tracks)) { let i = this.ptr[ch] || 0; while (i < L.length && L[i].t <= lim && L[i].t < ready && L[i].t < this.limit) { const n = L[i++]; if (n.t < this.begin) continue; if (this.mode === 'duet' && !this.pair(ch)) continue; if (this.rubs(ch, n) || this.occupied(n)) continue; if (n.role === 'hook' && this.mode !== 'off' && this.mood.playing) continue; if (n.by === 'small answer' && this.mood.playing) continue; if (ex && ex.some(x => x.ch === ch && Math.abs(x.t - n.t) < STEP * 2 && (ch !== 'drums' || x.lane === n.lane || 'HRO'.includes(n.lane)))) continue; if (this.figure && ch === 'bass' && n.t >= this.figure.s && n.t < this.figure.end) continue; notes.push(this.event(n, ch, ch)); } this.ptr[ch] = i; } this.sorted = this.cur;
    if (ex) for (const n of ex) if (n.t < this.limit) notes.push(this.event(n, n.ch, n.tag)); if (notes.length) this.say({ k: 'notes', who: 'band', notes });
  }
  commitPlan(t) { const p = this.plan; if (!p) return; const lim = t + this.hz, notes = []; p.notes.sort((a, b) => a.t - b.t); while (p.i < p.notes.length && p.notes[p.i].t <= lim && p.notes[p.i].t < this.limit) { const n = p.notes[p.i++]; notes.push(this.event(n, p.ch, p.tag)); } if (notes.length) this.say({ k: 'notes', who: 'partner', notes, tag: p.tag }); }
}
export { limbs, sing, move, rng };
