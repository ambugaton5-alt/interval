// What the input detector reports, put the way a musician would notice it.
// An attack is known first, its pitch a moment later, its end last of all.
const SR = 48000, db = x => 20 * Math.log10(Math.max(1e-6, x)), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export class Hearing {
  /** `late` is how long after the pick the detector first says so. Measured, not guessed. */
  constructor({ late = .018, pitchLate = .040, tail = .05 } = {}) { Object.assign(this, { late, pitchLate, tail, n: 0, cur: null, wait: null, ref: null, count: 0, last: null }); }
  /** Quiet and loud are relative to the way this instrument is coming in. */
  touch(rms) { const d = db(rms); if (this.ref == null) this.ref = d; this.ref += (d - this.ref) * (this.count++ < 8 ? .3 : .025); return clamp(.62 + (d - this.ref) / 26, .1, 1); }
  /** One detector event in, any number of facts out. Times are frames on the audio clock. */
  take(e, zero = 0) {
    const f = zero + Math.round(e.t * SR), out = [], put = (k, o) => out.push({ k, seen: f, ...o }), end = (x, at, k = 'release') => { put(k, { id: x.id, f: at }); if (this.cur === x) this.cur = null; if (this.wait === x) this.wait = null; };
    if (e.type === 'onset') {
      if (this.wait && f - this.wait.f < SR * .06) return out; if (this.wait) end(this.wait, f, 'muted');
      const x = { id: ++this.n, f: f - Math.round(this.late * SR), pk: e.rms, rms0: e.rms, poly: e.poly }; this.wait = x; put('attack', { id: x.id, f: x.f, v: this.touch(e.rms) });
    } else if (e.type === 'noteOn') {
      let x = this.wait; this.wait = null; if (!x || f - x.f > SR * .16) { if (x) end(x, f, 'muted'); x = { id: ++this.n, f: f - Math.round(this.pitchLate * SR), pk: e.attackRms }; put('attack', { id: x.id, f: x.f, v: this.touch(e.attackRms) }); }
      if (this.cur) end(this.cur, x.f); x.m = e.midi; this.cur = x; put('pitch', { id: x.id, f, m: e.midi, c: this.last?.conf ? clamp(this.last.conf, .6, .99) : .9 });
    } else if (e.type === 'noteOff') { if (this.cur) end(this.cur, Math.max(this.cur.f + 480, f - Math.round(this.tail * SR))); }
    else if (e.type === 'frame') {
      this.last = e; const w = this.wait; if (w) { w.pk = Math.max(w.pk, e.rms); const age = f - w.f; // no clear pitch: a mute dies away, a strum rings
        if (!w.rang && age > SR * .09 && e.rms < w.pk * .3) end(w, f, 'muted'); else if (age > SR * .16) { w.rang = true; if (e.silenceSec > .03 || e.rms < w.pk * .12) end(w, f); } }
    }
    return out;
  }
  lost(f) { this.cur = this.wait = null; return [{ k: 'lost', f, seen: f }]; }
  back(f) { return [{ k: 'back', f, seen: f }]; }
}
