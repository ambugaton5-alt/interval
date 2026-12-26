// What was heard, and only what was heard. Attack, pitch and release arrive as
// separate facts, because a player has started long before the pitch is certain.
import { T, mod, tone } from './theory.mjs';

// How long a silence goes on, in beats, once it has lasted a third of one: what is left of 1,973 pauses in 180 improvised guitar solos by six players (GuitarSet). Nine breaths in ten are over within two beats.
// Nothing in the phrase before a pause says much about its length. Who is playing says a lot, so this is only where the band starts from.
const BREATH = [[.3, 1], [.5, .532], [.75, .318], [1, .232], [1.5, .138], [2, .075], [2.5, .038], [3, .018], [4, .006]];
export const lasts = g => { if (g <= .3) return 1; for (let i = 1; i < BREATH.length; i++) if (g <= BREATH[i][0]) { const [a, x] = BREATH[i - 1], [b, y] = BREATH[i]; return x * (y / x) ** ((g - a) / (b - a)); } return .006 * .33 ** (g - 4); };
const med = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0;
export class Ear {
  /** `band(t)` returns the pitch classes the band attacks near t, to recognise bleed. */
  constructor({ bpm, band = null, at = null }) { Object.assign(this, { bpm, band, at, notes: [], phrase: [], breaths: [], open: new Map(), level: .6, on: true, last: -1e9, lastOff: -1e9, starts: [], chords: [], pauses: [], done: [], past: [], fresh: [], give: .35, trust: 3.5, sure: .65, ignored: { bleed: 0, false: 0, weak: 0 } }); }
  ms(x) { return x / 60000 * this.bpm * T; }

  /** Returns what the reply must do right now: 'yield', 'busy' or nothing. */
  hear(e) {
    if (e.k === 'lost') { this.on = false; for (const n of this.open.values()) n.off ??= e.t; this.open.clear(); this.phrase = []; return 'lost'; }
    if (e.k === 'back') { this.on = true; this.lastOff = e.t; return null; }
    if (!this.on) return null;
    if (e.k === 'attack') {
      if (e.v < .1) { this.ignored.weak++; return null; }
      const b = this.band?.(e.t); if (b?.length && e.v < Math.min(.34, this.level * .55)) { this.ignored.bleed++; this.maybe = { ...e, bleed: true }; return null; }
      const n = { id: e.id, t: e.t, v: e.v, m: null, conf: 0, off: null, kind: '?', was: this.last }; this.open.set(e.id, n); this.notes.push(n); if (this.notes.length > 400) this.notes.splice(0, 200); this.last = e.t; return 'yield';
    }
    if (e.k === 'chord') { this.chords.push({ t: e.t, ms: e.ms }); if (this.chords.length > 40) this.chords.shift(); return null; }
    const n = this.open.get(e.id);
    if (e.k === 'never') { if (n) { n.kind = 'false'; n.off = n.t; this.open.delete(n.id); this.ignored.false++; this.notes = this.notes.filter(x => x !== n); if (this.last === n.t) this.last = n.was; } return null; } // the pick that was not a pick
    if (e.k === 'pitch' && n) { if (e.c >= .6) { const fresh = n.kind !== 'note'; if (fresh) for (const o of [...this.open.values()]) if (o !== n && o.t < n.t && o.kind === 'note') { o.off = n.t; this.open.delete(o.id); } // one line at a time: a new note ends the last, even if its release was lost
      n.m = e.m; n.conf = e.c; n.kind = 'note'; if (e.all?.length > 1) n.all = e.all; if (fresh) this.join(n); } return 'busy'; }
    if (e.k === 'muted') { if (n) { n.kind = 'mute'; n.off = e.t; this.open.delete(e.id); this.touch(n); } return 'busy'; }
    if (e.k === 'release' && n) { n.off = e.t; this.open.delete(e.id); if (n.kind === '?') { if (e.t - n.t < this.ms(70)) { n.kind = 'false'; this.ignored.false++; } else { n.kind = 'tone'; this.touch(n); } } if (n.kind === 'note' || n.kind === 'tone') this.lastOff = Math.max(this.lastOff, e.t); return 'busy'; }
    return null;
  }
  touch(n) { this.lastOff = Math.max(this.lastOff, n.off ?? n.t); }
  join(n) {
    const quiet = (n.t - this.lastOff) / T; if (quiet >= .3 && this.lastOff > -1e8) { for (const p of this.pauses) p.w *= .9; this.pauses.push({ g: quiet, w: 1 }); if (this.pauses.length > 24) this.pauses.shift(); } // every pause counts, above all the ones the band took for an ending
    if (quiet >= .45 && this.phrase.length) { this.close(); } // a breath closes the phrase. Remembering it does not wait for anyone to answer
    const p = this.phrase.at(-1); if (!p) this.starts.push(n.t); else if (n.t > (p.off ?? n.t)) { this.breaths.push(n.t - p.off); if (this.breaths.length > 16) this.breaths.shift(); }
    if (this.starts.length > 12) this.starts.shift(); this.phrase.push(n); this.level += (n.v - this.level) * .12;
  }
  get holding() { for (const n of this.open.values()) if (n.kind === 'note' || n.kind === 'tone' || n.kind === '?') return n; return null; }
  /** Attacks that never became notes stop counting once a real one would have shown itself. */
  settle(now) { for (const n of this.open.values()) if (now - n.t > this.ms(20000)) { n.off = now; this.open.delete(n.id); this.lastOff = Math.max(this.lastOff, now); } // nothing rings for twenty seconds without a fresh report
    for (const n of this.open.values()) if (n.kind === '?' && now - n.t > this.ms(150)) { if (n.v < .4) { n.kind = 'false'; n.off = n.t; this.ignored.false++; this.open.delete(n.id); } else n.kind = 'tone'; } }

  /** The chance that a silence of `g` beats goes on for `more`. `give` is the share of pauses that hand over, before this player has shown how they do it. */
  room(g, more) { const K = this.trust, S = x => { let s = K * ((1 - this.give) * lasts(x) + this.give), w = K; for (const p of this.pauses) { w += p.w; if (p.g >= x) s += p.w; } return s / w; }; return S(g + more) / Math.max(1e-9, S(g)); }
  /** Is this a breath, or is the player handing over? And how long is there likely to be? */
  turn(now) {
    if (!this.on || !this.phrase.length || this.holding) return null;
    const P = this.phrase, l = P.at(-1), end = Math.max(l.off ?? l.t, this.lastOff), gap = now - end; if (gap < T * .3) return null;
    const ioi = P.slice(1).map((n, i) => n.t - P[i].t), pace = med(ioi) || T, c = this.at?.(l.t)?.c, t = c && !c.nc ? c.tones.find(x => x.pc === mod(l.m)) : null, long = (l.off ?? now) - l.t > pace * 1.3, g = gap / T, why = [];
    const odds = (p, k) => { const o = p / (1 - Math.min(.999, p)) * k; return o / (1 + o); }, lean = long ? 1.35 : .85, sure = L => odds(this.room(g, L), lean); // a long last note is the one sign that helps, and only a little
    let room = 0; for (const L of [8, 6, 4, 3, 2, 1.5]) if (sure(L) >= this.sure) { room = L; break; } if (P.length === 1 && g < 1) room = 0; if (now < l.t + Math.min(pace, T * 2) + T * .14) room = 0; // short notes with even gaps are one phrase: wait until the next one is overdue
    if (room) { if (long) why.push('the last note was the long one'); if (t) why.push('it ended on the ' + ({ 1: 'root', 3: 'third', b3: 'third', 5: 'fifth', b7: 'seventh', 7: 'seventh' }[t.deg] || t.deg)); const long2 = this.pauses.filter(p => p.g >= 2).length; why.push(this.pauses.length > 3 ? (long2 > this.pauses.length / 3 ? 'you often leave room about now' : 'this is longer than your breaths have been') : 'it lasted longer than a breath usually does'); }
    return { p: sure(1.5), over: room > 0, room, gap, end, why };
  }
  close() { if (this.phrase.length > 1) this.done.push(this.phrase); this.past.push(this.phrase); if (this.past.length > 4) this.past.shift(); this.phrase = []; }
  /** The phrase to answer. A last word of two or three notes is answered together with what led up to it. */
  take() { let p = this.phrase; const own = p; this.phrase = []; for (let i = this.past.length - 1; i >= 0 && p.length && p.length < 4 && p[0].t - (this.past[i].at(-1).off ?? this.past[i].at(-1).t) < T * 2; i--) p = [...this.past[i], ...p]; this.past = []; this.fresh = own; return p; }

  /** How the player is playing, kept as separate facts: louder, faster and building are not the same thing. */
  /**
   * Where this player stands against the way they have been playing: -1 as quiet and sparse as they get, 0 as usual, 1 right at the top. A build that takes sixteen bars doesn't show from one beat to the next, and shows here.
   * `sure`: from 0 to 1, how much there is to compare with. Somebody who goes on in the same way stands at 0, however loud they are.
   */
  stand(now, beats = 8) {
    const W = beats * T, at = [], back = Math.min(16, Math.floor((now - (this.notes[0]?.t ?? now)) / W)); for (let k = 0; k <= back; k++) { let n = 0, v = 0; for (const x of this.notes) if (x.t >= now - (k + 1) * W && x.t < now - k * W && x.kind !== 'false') { n++; v += x.v; } at.push(n ? { loud: v / n, many: n / beats } : null); }
    const was = at.slice(1).filter(Boolean); if (!at[0] || was.length < 2) return { stand: 0, sure: 0 }; const lg = d => Math.log2(d + .3), loud = med(was.map(x => x.loud)), many = med(was.map(x => lg(x.many))), q = (at[0].loud - loud) / .2 + (lg(at[0].many) - many) * .8; return { stand: Math.tanh(q / 1.7), sure: Math.min(1, (was.length - 1) / 3) };
  }
  state(now, beats = 8) {
    const far = now - beats * T, N = this.notes.filter(n => n.t >= far && (n.kind === 'note' || n.kind === 'tone' || n.kind === 'mute')); if (!N.length) return { playing: false, density: 0, loud: 0, pace: 0, build: 0 };
    const half = now - beats * T / 2, A = N.filter(n => n.t < half), B = N.filter(n => n.t >= half), mean = (L, f) => L.length ? L.reduce((s, n) => s + f(n), 0) / L.length : 0, pit = L => mean(L.filter(n => n.m != null), n => n.m), ioi = N.slice(1).map((n, i) => n.t - N[i].t).filter(x => x > T * .1);
    const louder = mean(B, n => n.v) - mean(A, n => n.v), more = (B.length - A.length) / (beats / 2), up = pit(B) && pit(A) ? pit(B) - pit(A) : 0;
    return { playing: now - Math.max(this.last, this.lastOff) < T * 2 || !!this.holding, density: N.length / beats, loud: mean(N, n => n.v), pace: med(ioi) / T, build: A.length > 2 && B.length > 2 ? Math.max(-1, Math.min(1, louder * 2.2 + more * .35 + up * .035)) : 0, louder, more, up };
  }
}
export const stable = (c, m) => !c.nc && !!tone(c, c.tones.find(t => t.pc === mod(m))?.deg);
