// What the input detector reports, put the way a musician would notice it.
// An attack is known first, its pitch a moment later, its end last of all.
// The detector also reports slides, wobbles and ringing strings as new notes. Each report is weighed against how real picks look and sound before anyone acts on it.
import { PICK, PITCH } from './earbook.mjs';
const SR = 48000, db = x => 20 * Math.log10(Math.max(1e-6, x)), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** Everything that could be known about a report when it came in. Loudness and tone are measured against this player's own, so neither the guitar nor the input level matters. */
export class Notice {
  constructor() { Object.assign(this, { fr: [], cur: null, last: null, level: null, tone: null, n: 0 }); }
  frame(e) { this.fr.push(e); if (this.fr.length > 3) this.fr.shift(); if (this.cur) this.cur.pk = Math.max(this.cur.pk, e.rms); }
  usual(rms, bright) { const d = db(rms), k = this.n++ < 8 ? .3 : .04; this.level = this.level == null ? d : this.level + (d - this.level) * k; this.tone = this.tone == null ? bright || .05 : this.tone + ((bright || .05) - this.tone) * k; }
  pick(e, rms = e.rms) {
    const a = this.fr.at(-1), b = this.fr.at(-2), c = this.cur, d = db(rms), t = Math.max(.01, this.tone ?? e.bright ?? .05), q = {
      gap: this.last ? Math.min(2000, (e.t - this.last.t) * 1000) : 2000, rise: a ? clamp(d - db(a.rms), -30, 30) : 30, rise2: b ? clamp(d - db(b.rms), -30, 30) : 30, peak: c ? clamp(d - db(c.pk), -40, 40) : null,
      step: c && e.midi > 0 ? e.midi - c.m : null, sure: e.conf ?? null, was: a ? a.conf : null, edge: a ? (e.bright - a.bright) / t : null, bright: e.bright / t, loud: this.level == null ? null : d - this.level, quiet: a ? a.silenceSec * 1000 : null };
    this.usual(rms, e.bright); this.last = { t: e.t, q }; return q;
  }
  pitch(e) {
    const l = this.last, fresh = !l || l.p || e.t - l.t > .16, q = fresh ? { ...this.pick({ ...e, conf: null }, e.attackRms), alone: 1 } : { ...l.q, alone: 0 }, c = this.cur; this.last.p = true;
    Object.assign(q, { move: c ? e.midi - c.m : null, off: Math.abs((e.exactMidi ?? e.midi) - e.midi), wait: fresh ? null : (e.t - l.t) * 1000, came: c ? clamp(db(e.attackRms) - db(c.pk), -40, 40) : null });
    this.cur = { m: e.midi, pk: e.attackRms }; return q;
  }
}
/** How likely it is that somebody really played that. Tables learned from real players: dev/ensemble/fit-ear.py. */
export function weigh(book, q) { let s = book.base; for (const [k, b, w] of book.t) { const v = q[k]; if (v == null) { s += w.at(-1); continue; } let i = 0; while (i < b.length && v >= b[i]) i++; s += w[i]; } return 1 / (1 + Math.exp(-s)); }

export class Hearing {
  /** `late` is how long after the pick the detector first says so. Measured, not guessed. `doubt`: below this a report is not acted on until its pitch is known. `cut`: below this it was never a new note. */
  constructor({ late = .018, pitchLate = .040, tail = .05, doubt = .5, cut = .4 } = {}) { Object.assign(this, { late, pitchLate, tail, doubt, cut, n: 0, cur: null, wait: null, maybe: null, off: null, ref: null, count: 0, last: null, note: new Notice() }); }
  /** Quiet and loud are relative to the way this instrument is coming in. */
  touch(rms) { const d = db(rms); if (this.ref == null) this.ref = d; this.ref += (d - this.ref) * (this.count++ < 8 ? .3 : .025); return clamp(.62 + (d - this.ref) / 26, .1, 1); }
  /** One detector event in, any number of facts out. Times are frames on the audio clock. */
  take(e, zero = 0) {
    const f = zero + Math.round(e.t * SR), out = [], put = (k, o) => out.push({ k, seen: f, ...o }), end = (x, at, k = 'release') => { put(k, { id: x.id, f: at }); if (this.cur === x) this.cur = null; if (this.wait === x) this.wait = null; }, sure = () => this.last?.conf ? clamp(this.last.conf, .6, .99) : .9;
    const close = () => { const o = this.off; this.off = null; if (o && o.x === this.cur) end(o.x, Math.max(o.x.f + 480, o.f - Math.round(this.tail * SR))); };
    if (e.type === 'onset') {
      const q = this.note.pick(e), p = weigh(PICK, q); if (this.wait && f - this.wait.f < SR * .06) return out; const at = f - Math.round(this.late * SR);
      if (p < this.doubt) { this.maybe = { f: at, rms: e.rms }; return out; } if (this.wait) end(this.wait, f, 'muted');
      const x = { id: ++this.n, f: at, pk: e.rms, rms0: e.rms, poly: e.poly }; this.wait = x; this.maybe = null; put('attack', { id: x.id, f: x.f, v: this.touch(e.rms) });
    } else if (e.type === 'noteOn') {
      const real = weigh(PITCH, this.note.pitch(e)) >= this.cut, held = this.off?.x || this.cur, m = this.maybe; let x = this.wait; this.wait = null; this.maybe = null; if (x && f - x.f > SR * .16) { end(x, f, 'muted'); x = null; }
      if (!real) { // Nothing new was played. The note you were on moved, or the detector said it twice.
        this.off = null; if (x) put('never', { id: x.id, f }); // In the first eighth of a second a note may still be sliding into place, or its first reading was a harmonic. After that the note you picked is the note you meant.
        if (held && held.m !== e.midi && f - held.f < SR * .13 && Math.abs(e.midi - held.m) < 8) { held.m = e.midi; put('pitch', { id: held.id, f, m: e.midi, c: sure(), slid: true }); } return out;
      }
      close(); if (!x) { x = { id: ++this.n, f: m ? m.f : f - Math.round(this.pitchLate * SR), pk: e.attackRms }; put('attack', { id: x.id, f: x.f, v: this.touch(m ? Math.max(m.rms, e.attackRms) : e.attackRms) }); }
      if (this.cur) end(this.cur, x.f); x.m = e.midi; this.cur = x; put('pitch', { id: x.id, f, m: e.midi, c: sure() });
    } else if (e.type === 'noteOff') { if (this.cur) this.off = { x: this.cur, f }; }
    else if (e.type === 'frame') {
      close(); this.note.frame(e); if (this.maybe && f - this.maybe.f > SR * .18) this.maybe = null;
      this.last = e; const w = this.wait; if (w) { w.pk = Math.max(w.pk, e.rms); const age = f - w.f; // no clear pitch: a mute dies away, a strum rings
        if (!w.rang && age > SR * .09 && e.rms < w.pk * .3) end(w, f, 'muted'); else if (age > SR * .16) { w.rang = true; if (e.silenceSec > .03 || e.rms < w.pk * .12) end(w, f); } }
    }
    return out;
  }
  lost(f) { this.cur = this.wait = this.maybe = this.off = null; return [{ k: 'lost', f, seen: f }]; }
  back(f) { return [{ k: 'back', f, seen: f }]; }
}
