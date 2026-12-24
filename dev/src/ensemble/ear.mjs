// What was heard, and only what was heard. Attack, pitch and release arrive as
// separate facts, because a player has started long before the pitch is certain.
import { T, mod, tone } from './theory.mjs';

const med = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0;
export class Ear {
  /** `band(t)` returns the pitch classes the band attacks near t, to recognise bleed. */
  constructor({ bpm, band = null, at = null }) { Object.assign(this, { bpm, band, at, notes: [], phrase: [], breaths: [], open: new Map(), level: .6, on: true, last: -1e9, lastOff: -1e9, starts: [], ignored: { bleed: 0, false: 0, weak: 0 } }); }
  ms(x) { return x / 60000 * this.bpm * T; }

  /** Returns what the reply must do right now: 'yield', 'busy' or nothing. */
  hear(e) {
    if (e.k === 'lost') { this.on = false; for (const n of this.open.values()) n.off ??= e.t; this.open.clear(); this.phrase = []; return 'lost'; }
    if (e.k === 'back') { this.on = true; this.lastOff = e.t; return null; }
    if (!this.on) return null;
    if (e.k === 'attack') {
      if (e.v < .1) { this.ignored.weak++; return null; }
      const b = this.band?.(e.t); if (b?.length && e.v < Math.min(.34, this.level * .55)) { this.ignored.bleed++; this.maybe = { ...e, bleed: true }; return null; }
      const n = { id: e.id, t: e.t, v: e.v, m: null, conf: 0, off: null, kind: '?' }; this.open.set(e.id, n); this.notes.push(n); if (this.notes.length > 400) this.notes.splice(0, 200); this.last = e.t; return 'yield';
    }
    const n = this.open.get(e.id);
    if (e.k === 'pitch' && n) { if (e.c >= .6) { const fresh = n.kind !== 'note'; if (fresh) for (const o of [...this.open.values()]) if (o !== n && o.t < n.t && o.kind === 'note') { o.off = n.t; this.open.delete(o.id); } // one line at a time: a new note ends the last, even if its release was lost
      n.m = e.m; n.conf = e.c; n.kind = 'note'; if (fresh) this.join(n); } return 'busy'; }
    if (e.k === 'muted') { if (n) { n.kind = 'mute'; n.off = e.t; this.open.delete(e.id); this.touch(n); } return 'busy'; }
    if (e.k === 'release' && n) { n.off = e.t; this.open.delete(e.id); if (n.kind === '?') { if (e.t - n.t < this.ms(70)) { n.kind = 'false'; this.ignored.false++; } else { n.kind = 'tone'; this.touch(n); } } if (n.kind === 'note' || n.kind === 'tone') this.lastOff = Math.max(this.lastOff, e.t); return 'busy'; }
    return null;
  }
  touch(n) { this.lastOff = Math.max(this.lastOff, n.off ?? n.t); }
  join(n) {
    const p = this.phrase.at(-1); if (!p) this.starts.push(n.t); else if (n.t > (p.off ?? n.t)) { this.breaths.push(n.t - p.off); if (this.breaths.length > 16) this.breaths.shift(); }
    if (this.starts.length > 12) this.starts.shift(); this.phrase.push(n); this.level += (n.v - this.level) * .12;
  }
  get holding() { for (const n of this.open.values()) if (n.kind === 'note' || n.kind === 'tone' || n.kind === '?') return n; return null; }
  /** Attacks that never became notes stop counting once a real one would have shown itself. */
  settle(now) { for (const n of this.open.values()) if (now - n.t > this.ms(20000)) { n.off = now; this.open.delete(n.id); this.lastOff = Math.max(this.lastOff, now); } // nothing rings for twenty seconds without a fresh report
    for (const n of this.open.values()) if (n.kind === '?' && now - n.t > this.ms(150)) { if (n.v < .4) { n.kind = 'false'; n.off = n.t; this.ignored.false++; this.open.delete(n.id); } else n.kind = 'tone'; } }

  /** Is this a breath, or is the player handing over? */
  turn(now) {
    if (!this.on || !this.phrase.length || this.holding) return null;
    const P = this.phrase, l = P.at(-1), end = Math.max(l.off ?? l.t, this.lastOff), gap = now - end; if (gap < T * .3) return null;
    const ioi = P.slice(1).map((n, i) => n.t - P[i].t), pace = med(ioi) || T, own = this.breaths.length > 3 ? this.breaths.slice().sort((a, b) => a - b)[Math.floor(this.breaths.length * .8)] : T * .45, c = this.at?.(l.t)?.c, t = c && !c.nc ? c.tones.find(x => x.pc === mod(l.m)) : null;
    const long = (l.off ?? now) - l.t > pace * 1.3, why = []; let s = -1.05 + gap / Math.max(T * .5, own * 1.15) * .75; if (long) { s += .4; why.push('the last note was the long one'); }
    if (t) { s += .3; why.push('it ended on the ' + ({ 1: 'root', 3: 'third', b3: 'third', 5: 'fifth', b7: 'seventh', 7: 'seventh' }[t.deg] || t.deg)); } // Short notes with even gaps are one phrase. Wait until the next one is overdue.
    if (now < l.t + Math.min(pace, T * 2) + T * .14) { s -= 1.2; } if (P.length === 1) s -= .35; if (P.length >= 3) s += .15; if (gap > T * 1.4) { s += 1; why.push('the gap outlasted a breath'); }
    return { p: 1 / (1 + Math.exp(-s * 3)), over: s >= 0, gap, end, why };
  }
  take() { const p = this.phrase; this.phrase = []; return p; }

  /** How the player is playing, kept as separate facts: louder, faster and building are not the same thing. */
  state(now, beats = 8) {
    const far = now - beats * T, N = this.notes.filter(n => n.t >= far && (n.kind === 'note' || n.kind === 'tone' || n.kind === 'mute')); if (!N.length) return { playing: false, density: 0, loud: 0, pace: 0, build: 0 };
    const half = now - beats * T / 2, A = N.filter(n => n.t < half), B = N.filter(n => n.t >= half), mean = (L, f) => L.length ? L.reduce((s, n) => s + f(n), 0) / L.length : 0, pit = L => mean(L.filter(n => n.m != null), n => n.m), ioi = N.slice(1).map((n, i) => n.t - N[i].t).filter(x => x > T * .1);
    const louder = mean(B, n => n.v) - mean(A, n => n.v), more = (B.length - A.length) / (beats / 2), up = pit(B) && pit(A) ? pit(B) - pit(A) : 0;
    return { playing: now - Math.max(this.last, this.lastOff) < T * 2 || !!this.holding, density: N.length / beats, loud: mean(N, n => n.v), pace: med(ioi) / T, build: A.length > 2 && B.length > 2 ? Math.max(-1, Math.min(1, louder * 2.2 + more * .35 + up * .035)) : 0, louder, more, up };
  }
}
export const stable = (c, m) => !c.nc && !!tone(c, c.tones.find(t => t.pc === mod(m))?.deg);
