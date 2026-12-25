// Two ears, one opinion. The quick ear says within 20 ms that you played something, so the band can get out of the way.
// The careful ear says a moment later what it was, chords and all. A report that neither ear can stand behind never happened.
import { Notice, weigh } from './hearing.mjs';
import { PICK, PITCH } from './earbook.mjs';
const SR = 48000, db = x => 20 * Math.log10(Math.max(1e-6, x)), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** Nobody frets two neighbouring semitones at once, and a loud string's overtones are not extra notes. Keep the surer of each pair. */
export function clear(N, hint = null) {
  const L = N.map(n => ({ m: n.m, s: n.sure + (n.m === hint ? .12 : 0), p: n.sure })).sort((a, b) => b.s - a.s), out = []; for (const n of L) { if (out.some(o => Math.abs(o.m - n.m) <= 1)) continue; if (n.p < .8 && out.some(o => [12, 19, 24, 28, 31].includes(n.m - o.m) && o.s > n.s)) continue; out.push(n); } return out.map(n => n.m).sort((a, b) => a - b);
}
export class Both {
  /** `doubt`: how likely a pick must look for the band to react at once. `alone`: how likely it must look to count when the careful ear heard nothing. `near`: how far apart the two may be, in seconds, and still mean the same note. */
  constructor({ late = .018, pitchLate = .040, doubt = .5, alone = .85, near = .05, settle = .03 } = {}) { Object.assign(this, { late, pitchLate, doubt, alone, near, settle, n: 0, note: new Notice(), wait: [], heard: [], cur: null, loose: null, ref: null, count: 0, rms: 0, quiet: 1, to: -1, chord: '', held: 0 }); }
  touch(rms) { const d = db(rms); if (this.ref == null) this.ref = d; this.ref += (d - this.ref) * (this.count++ < 8 ? .3 : .025); return clamp(.62 + (d - this.ref) / 26, .1, 1); }
  put(out, k, seen, o) { out.push({ k, seen, ...o }); }
  end(out, seen, f, k = 'release') { const c = this.cur; if (!c) return; this.cur = null; this.put(out, k, seen, { id: c.id, f: Math.max(c.f + 480, f) }); }

  /** One report from the quick ear. */
  take(e, zero = 0) {
    const out = [], f = zero + Math.round(e.t * SR);
    if (e.type === 'onset') {
      const p = weigh(PICK, this.note.pick(e)), a = { f: f - Math.round(this.late * SR), t: e.t - this.late, p, m: null, rms: e.rms, pk: e.rms, id: null }, last = this.wait.at(-1); if (last && last.id && a.t - last.t < .06 && last.m == null) return out;
      if (p >= this.doubt) { a.id = ++this.n; this.put(out, 'attack', f, { id: a.id, f: a.f, v: this.touch(e.rms) }); } this.wait.push(a);
    } else if (e.type === 'noteOn') {
      const q = this.note.pitch(e), p = weigh(PITCH, q), a = !q.alone && this.wait.at(-1); if (a && Math.abs(e.t - a.t) < .2) Object.assign(a, { p: a.p2 = p, m: e.midi, rms: Math.max(a.rms, e.attackRms) }); else this.wait.push({ f: f - Math.round(this.pitchLate * SR), t: e.t - this.pitchLate, p, p2: p, m: e.midi, rms: e.attackRms, pk: e.attackRms, id: null });
    } else if (e.type === 'noteOff') { if (this.cur?.by === 'quick') this.end(out, f, f - Math.round(.05 * SR)); }
    else if (e.type === 'frame') {
      this.note.frame(e); this.rms = e.rms; this.quiet = e.silenceSec; const w = this.loose; for (const a of this.wait) a.pk = Math.max(a.pk, e.rms);
      if (w) { w.pk = Math.max(w.pk, e.rms); const age = (f - w.f) / SR; if (age > .09 && e.rms < w.pk * .3) { this.loose = null; this.put(out, w.rang ? 'release' : 'muted', f, { id: w.id, f }); } else if (age > .16) { w.rang = true; if (e.silenceSec > .03) { this.loose = null; this.put(out, 'release', f, { id: w.id, f }); } } } // no pitch from either ear: a mute dies away, a scrape or a strum rings
      if (this.cur && e.silenceSec > .06) this.end(out, f, f - Math.round(e.silenceSec * SR));
      if (this.to >= 0 && e.t - this.to > .3) out.push(...this.careful([], null, e.t - .05, zero)); // the careful ear has fallen behind: carry on with what the quick one said
    }
    return out;
  }

  /** What the careful ear has made up its mind about: struck notes, what is sounding, and the time up to which it is sure. */
  careful(notes, sounding, to, zero = 0) {
    const out = [], now = zero + Math.round((to + .04) * SR), at = t => zero + Math.round(t * SR); this.to = to; this.heard.push(...notes.map(n => ({ ...n, used: false })));
    // A pick waits until the careful ear has listened just past it.
    while (this.wait.length && to >= this.wait[0].t + this.settle) {
      const a = this.wait.shift(), N = this.heard.filter(h => !h.used && Math.abs(h.t - a.t) < this.near);
      if (N.length) { const rival = this.wait.find(b => N.every(h => Math.abs(h.t - b.t) < Math.abs(h.t - a.t)) && b.p > a.p); if (rival && !a.id) continue; for (const h of N) h.used = true; this.sound(out, a, clear(N, a.m), 'careful', now, Math.max(...N.map(h => h.sure))); }
      else if ((a.p2 ?? a.p * .8) >= this.alone) { if (a.m != null) this.sound(out, a, [a.m], 'quick', now, a.p2); else { if (!a.id) { a.id = ++this.n; this.put(out, 'attack', now, { id: a.id, f: a.f, v: this.touch(a.rms) }); } this.loose = a; } }
      else if (a.id) this.put(out, 'never', now, { id: a.id, f: a.f });
    }
    // A note only the careful ear noticed: a hammer-on, a string picked softly under others, or the rest of a chord.
    for (const h of this.heard) if (!h.used && to >= h.t + this.settle && !this.wait.some(a => Math.abs(a.t - h.t) < this.near)) {
      const G = this.heard.filter(x => !x.used && Math.abs(x.t - h.t) < .035); for (const x of G) x.used = true; const ms = clear(G), c = this.cur;
      if (c && Math.abs(at(h.t) - c.f) < this.near * SR) { c.all = [...new Set([...c.all, ...ms.filter(m => !c.all.some(q => Math.abs(q - m) === 1))])].sort((x, y) => x - y); if (c.by === 'quick' || c.all.at(-1) !== c.m) { c.by = 'careful'; c.m = c.all.at(-1); this.put(out, 'pitch', now, { id: c.id, f: now, m: c.m, c: .95, all: c.all.slice(), later: true }); } }
      else this.sound(out, { f: at(h.t), t: h.t, rms: this.rms, id: null }, ms, 'careful', now, Math.max(...G.map(x => x.sure)));
    }
    this.heard = this.heard.filter(h => to - h.t < .3);
    if (sounding) { const c = this.cur; if (c?.by === 'careful') { if (sounding.some(m => Math.abs(m - c.m) <= 2)) c.gone = 0; // still there, or bent
        else if ((c.gone = (c.gone || 0) + 1) >= 3) this.end(out, now, now - Math.round(.06 * SR)); }
      const pcs = new Set(sounding.map(m => m % 12)), key = pcs.size > 2 ? sounding.join() : ''; if (key && key === this.chord) { if (++this.held === 4) this.put(out, 'chord', now, { f: now - Math.round(.12 * SR), ms: sounding.slice() }); } else { this.chord = key; this.held = key ? 1 : 0; } }
    return out;
  }
  sound(out, a, ms, by, now, sure) {
    ms = [...new Set(ms)].sort((x, y) => x - y); if (!a.id) { a.id = ++this.n; this.put(out, 'attack', now, { id: a.id, f: a.f, v: this.touch(a.rms) }); } if (this.cur) this.end(out, now, a.f); if (this.loose) { this.put(out, 'release', now, { id: this.loose.id, f: a.f }); this.loose = null; }
    this.cur = { id: a.id, f: a.f, m: ms.at(-1), all: ms, by, gone: 0 }; this.put(out, 'pitch', now, { id: a.id, f: now, m: ms.at(-1), c: clamp(sure || .9, .6, .99), all: ms });
  }
  lost(f) { this.cur = this.loose = null; this.wait = []; this.heard = []; return [{ k: 'lost', f, seen: f }]; }
  back(f) { return [{ k: 'back', f, seen: f }]; }
}
