// The Ensemble stage. One object plays the whole band, sample by sample, in the
// AudioWorklet and in Node. Every attack carries its own release, so a dropped
// message can never leave a note hanging.
import { places, shaken, turn, touch, fresh } from './takes.mjs';
import { SR, choose } from './bank.mjs';
import { BLOCK, db, Eq, Comp, Hold, Early, Room, Master, Organ, clip } from './fx.mjs';

const TAU = 2 * Math.PI, ms = x => Math.round(x * SR / 1000);
const DRUM_RMS = { K: .150, S: .136, X: .080, T: .106, M: .108, F: .114, H: .036, P: .022, O: .040, R: .042, B: .042, C: .042, Q: .05, Y: .05, Z: .06, L: .10, U: .07, V: .085, W: .085, I: .05, J: .045 };

// How a string falls silent under a hand, measured on 2,235 stopped notes in dry recordings (dev/ensemble/mine-damp.mjs): quick at first, then a soft tail, treble first.
const DAMP = (() => { const P = [[0, 0], [5, -3], [10, -7.5], [15, -9.5], [25, -13.5], [35, -17], [45, -20.5], [65, -26.5], [85, -30], [115, -34], [155, -38], [200, -48], [240, -70]], N = 480, t = new Float32Array(N + 2); let k = 0; for (let i = 0; i <= N; i++) { const x = i * 240 / N; while (k < P.length - 2 && P[k + 1][0] <= x) k++; t[i] = 10 ** ((P[k][1] + (P[k + 1][1] - P[k][1]) * (x - P[k][0]) / (P[k + 1][0] - P[k][0])) / 20); } t[N] = t[N + 1] = 0; return t; })();
class Voice {
  constructor() { this.on = false; this.lp = 0; this.lpR = 0; }
  start(bank, z, o) {
    this.bank = bank; this.z = z; this.on = true; this.id = o.id; this.tag = o.tag; this.ch = o.ch; this.key = o.key; this.lane = o.lane;
    this.wait = o.at; this.pos = 0; this.i = 0;
    this.semi = o.semi || 0; this.base = 2 ** (this.semi / 12); this.step = this.base;
    this.gL = o.gL * z.q; this.gR = (o.gR ?? o.gL) * z.q;
    this.hold = o.hold ?? 1e12; this.rel = Math.max(48, o.rel ?? 900); this.cut = o.cut; this.lp = this.lpR = 0;
    this.k = o.cut ? 1 - Math.exp(-TAU * o.cut / SR) : 1; this.dst = o.dst;
    this.glide = o.glide || null; this.bend = o.bend || null; this.bk = 0; this.vib = o.vib || null; this.fall = o.fall || 0;
    this.loop = o.loop || null; this.att = o.att || 12; this.relAt = -1; this.skip = o.skip || 0; this.pos = this.skip; this.vph = 0;
    this.gain = 1; this.k0 = this.k; this.dark = o.dark ?? 0.10; this.swell = o.swell || 0; this.damp = o.damp || 0; this.tail = false; this.top = 1;
  }
  /** How loud a note that is already fading still is, so stopping it sooner never lifts it first. */
  now() { if (this.relAt < 0) return 1; const u = Math.min(1, (this.i - this.relAt) / this.rel); return this.top * (this.tail ? DAMP[u * 480 | 0] : .5 + .5 * Math.cos(Math.PI * u)); }
  off(rel) { if (this.relAt < 0 || rel < this.rel) { this.top = this.now(); this.tail = false; this.relAt = this.i; if (rel) this.rel = Math.max(32, rel); if (this.wait > 0) this.on = false; } }
  cents() {
    let c = 0; const t = this.i;
    const g = this.glide;
    if (g) { const u = Math.min(1, Math.max(0, (t - g.wait) / g.len)); c += g.cents * (1 - u * u * (3 - 2 * u)); }
    const b = this.bend;
    if (b) {
      let k = this.bk || 0; while (k < b.length && b[k][0] <= t) k++; this.bk = k;
      if (!k) c += b[0][1];
      else if (k === b.length) c += b[k - 1][1];
      else { const u = (t - b[k - 1][0]) / (b[k][0] - b[k - 1][0]); c += b[k - 1][1] + (b[k][1] - b[k - 1][1]) * (b.length > 6 ? u : u * u * (3 - 2 * u)); }
    }
    const v = this.vib;
    if (v && t > v.wait) { const d = Math.min(1, (t - v.wait) / (0.35 * SR)); this.vph += 16 * v.rate / SR; c += v.cents * d * (v.up ? 0.5 - 0.5 * Math.cos(TAU * this.vph) : Math.sin(TAU * this.vph)); }
    if (this.fall) c += this.fall * Math.exp(-t / (0.045 * SR));
    return c;
  }
  render(L, R, n) {
    const A = this.bank.L, B = this.bank.R, z = this.z, off = z.off, end = z.len - 4, moving = this.glide || this.bend || this.vib || this.fall;
    let i = 0;
    if (this.wait > 0) { if (this.wait >= n) { this.wait -= n; return; } i = this.wait; this.wait = 0; }
    const lo = this.loop;
    for (; i < n; i++) {
      if (moving && (this.i & 15) === 0) this.step = this.base * 2 ** (this.cents() / 1200);
      if (this.relAt < 0 && this.i >= this.hold) { this.relAt = this.i; if (this.damp) { this.tail = true; this.rel = .24 * SR * this.damp; } }
      let e = this.i < this.att ? this.i / this.att : 1;
      if (this.swell && this.i < this.swell) e *= 0.25 + 0.75 * this.i / this.swell;
      let k = this.k;
      if (this.relAt >= 0) {
        const u = (this.i - this.relAt) / this.rel;
        if (u >= 1) { this.on = false; return; }
        if (this.tail) { const x = u * 480, j = x | 0; e *= this.top * (DAMP[j] + (DAMP[j + 1] - DAMP[j]) * (x - j)); k = this.k * (1 - .7 * Math.min(1, u * 4)); }
        else { e *= this.top * (0.5 + 0.5 * Math.cos(Math.PI * u)); k = this.k * (1 - (1 - this.dark) * u); }
      }
      if (this.pos >= end) { this.on = false; return; }
      const j = this.pos | 0, f = this.pos - j, p = off + j;
      const a0 = j ? A[p - 1] : 0, a1 = A[p], a2 = A[p + 1], a3 = A[p + 2];
      let x = ((0.5 * (a3 - a0) + 1.5 * (a1 - a2)) * f + (a0 - 2.5 * a1 + 2 * a2 - 0.5 * a3)) * f;
      x = (x + 0.5 * (a2 - a0)) * f + a1;
      let y = x;
      if (B) {
        const b0 = j ? B[p - 1] : 0, b1 = B[p], b2 = B[p + 1], b3 = B[p + 2];
        y = ((0.5 * (b3 - b0) + 1.5 * (b1 - b2)) * f + (b0 - 2.5 * b1 + 2 * b2 - 0.5 * b3)) * f;
        y = (y + 0.5 * (b2 - b0)) * f + b1;
      }
      if (lo && this.pos > lo[1] - lo[2]) {
        const u = (this.pos - lo[1] + lo[2]) / lo[2], q = off + ((this.pos - (lo[1] - lo[0])) | 0);
        const s = Math.sin(u * Math.PI / 2), c = Math.cos(u * Math.PI / 2);
        x = x * c + A[q] * s; y = y * c + (B ? B[q] : A[q]) * s;
        if (this.pos >= lo[1]) this.pos -= lo[1] - lo[0];
      }
      if (k < 0.999) { this.lp += (x - this.lp) * k; x = this.lp; if (R) { this.lpR += (y - this.lpR) * k; y = this.lpR; } }
      L[i] += x * e * this.gL;
      if (R) R[i] += y * e * this.gR;
      this.pos += this.step; this.i++;
    }
  }
}

// Small analogue voice for pads and synth bass.
class Synth {
  constructor() { this.on = false; }
  start(o) { Object.assign(this, { on: true, wait: o.at, i: 0, id: o.id, tag: o.tag, ch: o.ch, f: 440 * 2 ** ((o.m - 69) / 12) / SR, hold: o.hold, rel: o.rel, v: o.v, p: o.patch, relAt: -1, a: 0, b: 0.37, s1: 0, s2: 0, g: o.g, pan: o.pan }); }
  off(rel) { if (this.relAt < 0) { this.relAt = this.i; if (rel) this.rel = rel; } }
  render(L, R, n) {
    let i = 0;
    if (this.wait > 0) { if (this.wait >= n) { this.wait -= n; return; } i = this.wait; this.wait = 0; }
    const P = this.p, saw = (ph, d) => { let v = 2 * ph - 1; if (ph < d) { const t = ph / d; v -= t + t - t * t - 1; } else if (ph > 1 - d) { const t = (ph - 1) / d; v -= t * t + t + t + 1; } return v; };
    let g = this.cg || 0.1;
    for (; i < n; i++) {
      if (this.relAt < 0 && this.i >= this.hold) this.relAt = this.i;
      let e = Math.min(1, this.i / P.att);
      if (this.relAt >= 0) { const u = (this.i - this.relAt) / this.rel; if (u >= 1) { this.on = false; return; } e *= (1 - u) * (1 - u); }
      if ((this.i & 31) === 0) { const c = P.cut * (0.6 + 0.8 * this.v) + P.env * this.v * Math.exp(-this.i / P.dec); g = this.cg = Math.tan(Math.PI * Math.min(0.4, c / SR)); }
      this.a += this.f; if (this.a >= 1) this.a -= 1;
      this.b += this.f * P.det; if (this.b >= 1) this.b -= 1;
      const x = P.sin ? 1.5 * Math.tanh(1.6 * Math.sin(TAU * this.a)) : P.sq ? 0.7 * (saw(this.a, this.f) - saw((this.a + P.sq) % 1, this.f)) + 0.35 * saw(this.b, this.f) : 0.6 * saw(this.a, this.f) + 0.6 * saw(this.b, this.f * P.det);
      const k = P.res, h = (x - (g + k) * this.s1 - this.s2) / (1 + g * (g + k));
      const bp = g * h + this.s1; this.s1 = g * h + bp; const lp = g * bp + this.s2; this.s2 = g * bp + lp;
      const y = lp * e * this.g * (0.35 + 0.65 * this.v);
      L[i] += y * (1 - this.pan); R[i] += y * (1 + this.pan); this.i++;
    }
  }
}

const PATCH = {
  pad: { att: ms(320), cut: 900, env: 500, dec: 0.8 * SR, det: 1.006, res: 1.2 },
  glass: { att: ms(90), cut: 1700, env: 900, dec: 0.5 * SR, det: 1.004, res: 1.0 },
  sub: { att: ms(4), cut: 420, env: 900, dec: 0.10 * SR, det: 1.002, res: 0.9, sq: 0.5, low: 1 },
  acid: { att: ms(3), cut: 300, env: 1900, dec: 0.12 * SR, det: 1.001, res: 0.45, low: 1 },
  eight: { att: ms(3), cut: 900, env: 700, dec: 0.05 * SR, det: 1, res: 1, sin: 1, low: 1 },
  round: { att: ms(4), cut: 520, env: 700, dec: 0.16 * SR, det: 1.003, res: 0.9, low: 1 },
  pulse: { att: ms(3), cut: 800, env: 1500, dec: 0.09 * SR, det: 1.004, res: 0.7, sq: 0.3, low: 1 },
  square: { att: ms(1), cut: 9000, env: 0, dec: SR, det: 2, res: 1.4, sq: 0.5, dry: 1 },
  pluck: { att: ms(2), cut: 700, env: 4200, dec: 0.13 * SR, det: 1.006, res: 0.8 },
  saw: { att: ms(12), cut: 3400, env: 1200, dec: 0.4 * SR, det: 1.009, res: 1.1 },
  brass: { att: ms(38), cut: 900, env: 2200, dec: 0.5 * SR, det: 1.007, res: 1.0 },
};

const BASS_AMP = {
  finger: { split: 210, drive: 4.2, edge: .85, post: [['hp', 36, .74], ['pk', 82, .95, 1.4], ['pk', 225, .9, -3.4], ['pk', 460, 1.05, .6], ['pk', 950, .9, 6], ['pk', 2300, .8, 3], ['lp', 4600]], cut: [1850, 340, 65], rel: 18 },
  pickbass: { split: 175, drive: 7.2, edge: .98, post: [['hp', 36, .74], ['pk', 100, .95, 1.6], ['pk', 230, 1, -1.8], ['pk', 900, 1.05, 2.4], ['pk', 1800, 1.15, 1.6], ['pk', 3400, .85, -1.8], ['lp', 4600]], cut: [2600, 340, 60], rel: 16 },
  upright: { split: 0, post: [['hp', 34], ['pk', 170, .86, -1.4], ['pk', 720, .9, 2.0], ['pk', 1500, .9, 1.5], ['lp', 5200]], cut: [4600, 0, 0], rel: 40 },
};

export class Stage {
  constructor({ banks = {}, amps = {}, ir = null, sheet = {} } = {}) {
    this.banks = banks; this.amps = amps; this.frame = 0; this.q = []; this.head = 0;
    this.pool = Array.from({ length: 128 }, () => new Voice()); this.syn = Array.from({ length: 24 }, () => new Synth());
    this.b = Array.from({ length: 12 }, () => new Float32Array(BLOCK));
    this.early = new Early(); this.room = ir ? new Room(ir, sheet.room || {}) : null;
    this.master = new Master(sheet.master || {}); this.solo = null; this.meter = {}; this.late = 0; this.tardy = [];
    this.sheet = sheet; this.wet = db(sheet.wet ?? -9); this.kick = 0; this.ch = {};
    for (const [name, c] of Object.entries(sheet.ch || {})) this.add(name, c);
    this.sL = new Float32Array(BLOCK); this.sR = new Float32Array(BLOCK); this.eL = new Float32Array(BLOCK); this.eR = new Float32Array(BLOCK); this.rL = new Float32Array(BLOCK); this.rR = new Float32Array(BLOCK);
    this.zero = new Float32Array(BLOCK);
  }
  add(name, c) {
    const pan = c.pan || 0, s = { c, name, gain: db(c.gain || 0), g: 1, want: 1, slew: 0.0006, pl: Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2, pr: Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2, er: c.er ?? 0.3, send: c.room ?? 0.4, width: c.width ?? 1, live: 0 };
    s.eq = [new Eq(c.eq || []), new Eq(c.eq || [])]; s.comp = c.comp ? new Comp(c.comp) : null; s.hold = c.hold ? new Hold(c.hold) : null;
    if (c.kind === 'drums') {
      const e = c.shell || {};
      s.sub = { K: this.pair([['hp', 32], ['pk', 62, .95, 3 + (e.k || 0)], ['pk', 250, 1, -2.8], ['pk', 2800, 1.1, 1.8 + (e.ka || 0)]]), S: this.pair([['hp', 85], ['pk', 190, 1.1, 2.4 + (e.s || 0)], ['pk', 480, 1.1, -1.4], ['pk', 3200, 1, 2]]), T: this.pair([['hp', 60], ['pk', 110, .9, 1.8], ['pk', 360, 1, -1.8], ['pk', 3200, 1, 1.2]]), C: this.pair([['hp', 320], ['pk', 6200, 1, -2.6], ['hs', 9000, .71, -3], ['lp', 13500]]) };
      s.par = new Comp({ th: -30, ratio: 4, att: 5, rel: 80, mk: 6 }); s.punch = new Comp({ th: -14, ratio: 2.2, att: 22, rel: 85, mk: 1 });
    }
    if (c.kind === 'bass') { const a = BASS_AMP[c.bank] || BASS_AMP.finger; s.amp = a; s.split = new Eq([['lp', a.split || 200, .74]]); s.post = new Eq(a.post); s.le = 0; s.ee = 0; if (c.rig && this.amps[name]) { const r = c.rig; s.studio = this.amps[name]; s.hand = new Comp(r.hand || { th: -20, ratio: 1.8, att: 22, rel: 120, mk: 1.2 }); s.di = new Eq([['lp', r.split || 140, .6]]); s.pre = new Eq(r.pre || [['hp', 45]]); s.after = new Eq(r.post || []); s.glue = new Comp(r.glue || { th: -16, ratio: 1.5, att: 30, rel: 160, mk: .6 }); s.out = new Float32Array(BLOCK); } }
    if (c.kind === 'gtr' || c.kind === 'keys' && c.rig && this.amps[name]) { s.amped = c.kind === 'keys'; s.clean = !c.rig.gate && (c.rig.alt ? /^(texas2?|twin|jazz|dumble)$/.test(c.rig.alt) : c.rig.model === 'riffsmith-clean'); s.pre = new Eq(c.rig.pre || []); s.post = new Eq(c.rig.post || []); s.di = new Float32Array(BLOCK); s.out = new Float32Array(BLOCK); s.gate = 0; }
    if (c.kind === 'organ') { s.org = new Organ(); if (c.bars) s.org.bars = c.bars; s.org.perc = c.perc || 0; if (c.push) s.org.push = c.push; }
    if (c.kind === 'synth') { s.cl = new Float32Array(2048); s.cw = 0; s.cp = 0; }
    this.ch[name] = s;
  }
  pair(b) { return [new Eq(b), new Eq(b)]; }

  // Keep the queue sorted. New events usually belong at the end.
  post(list) {
    for (const e of list) {
      if (e.f < this.frame) { this.late++; if (this.tardy.length < 40) this.tardy.push([Math.round((this.frame - e.f) / 48), e.ch, e.k, e.tag || '', e.at ? Math.round((this.frame - e.at) / 48) : null]); e.f = this.frame; }
      let i = this.q.length; this.q.push(e);
      while (i > this.head && this.q[i - 1].f > e.f) { this.q[i] = this.q[i - 1]; i--; }
      this.q[i] = e;
    }
  }
  // Withdraw what has not sounded and let go of what has.
  cancel({ ch = null, tag = null, from = this.frame, rel = 45, sounding = true }) {
    let n = 0;
    const hit = e => (!ch || e.ch === ch || e.ch === ch + ':') && (!tag || e.tag === tag);
    const keep = [];
    for (let i = this.head; i < this.q.length; i++) { const e = this.q[i]; if (e.k === 'key-') { if (sounding && hit(e)) this.ch[e.ch]?.org?.set(e.m, 0, false); else keep.push(e); continue; } if (e.f >= from && hit(e)) n++; else keep.push(e); }
    this.q = keep; this.head = 0;
    let cut = 0;
    if (sounding) {
      for (const v of this.pool) if (v.on && hit(v)) { v.off(ms(rel)); cut++; }
      for (const v of this.syn) if (v.on && hit(v)) { v.off(ms(rel)); cut++; }
    }
    return { withdrawn: n, released: cut };
  }
  stop(rel = 60) {
    this.q = []; this.head = 0;
    for (const v of this.pool) if (v.on) v.off(ms(rel));
    for (const v of this.syn) if (v.on) v.off(ms(rel));
    for (const c of Object.values(this.ch)) if (c.org) { c.org.keys.clear(); c.org.set(0, 0, false); }
  }
  voice() { for (const v of this.pool) if (!v.on) return v; let o = this.pool[0]; for (const v of this.pool) if (v.i > o.i) o = v; return o; }

  /** The recording for this hit. `take` names it, for two performances that have to be the same down to the recording. */
  choose(bank, key, vel) { if (this.many && this.take == null && bank) return fresh(bank, key, vel); if (this.take != null && bank) bank.rr.set(key, this.take + (bank.turn || 0)); return choose(bank, key, vel); }
  fire(e, at) {
    const s = this.ch[e.ch]; this.take = s?.c.side === 1 && e.take === 2 ? null : e.take; // the right half of a doubled guitar used to be marked as take 2, of recordings that had only one
    if (!s) { if (e.lane === 'K' && e.k === 'on') this.kickAt = { at, v: e.v }; return; } // a bass player alone in a room still makes way for the kick
    const c = s.c; this.many = !!c.takes;
    if (e.k === 'gain') { s.want = db(e.db); s.slew = 1 - Math.exp(-1 / ((e.ms || 80) * 0.001 * SR / 3)); return; }
    if (e.k === 'off') { if (s.org) { if (e.m != null) s.org.set(e.m, 0, false); return; } for (const v of this.pool) if (v.on && v.ch === e.ch && v.id === e.id) v.off(ms(e.rel || 60)); return; }
    if (e.k === 'leslie') { if (s.org) s.org.fast = e.fast ? 1 : 0; return; }
    s.live = SR * 8;
    if (c.kind === 'drums') return this.hit(s, e, at);
    if (c.kind === 'organ') { s.org.set(e.m, e.k === 'key-' ? 0 : e.v, e.k !== 'key-'); if (e.k !== 'key-') { const u = { f: e.f + (e.d || SR), ch: e.ch, k: 'key-', m: e.m, tag: e.tag }; this.post([u]); } return; }
    if (c.kind === 'synth') {
      let v = this.syn.find(x => !x.on) || this.syn[0]; const P = PATCH[c.patch || 'pad']; if (P.low) for (const v2 of this.syn) if (v2.on && v2.ch === e.ch) v2.off(ms(8));
      v.start({ at, id: e.id, tag: e.tag, ch: e.ch, m: e.m, hold: e.d ?? SR, rel: ms(c.rel ?? 420), v: e.v, patch: P, g: 0.055, pan: ((e.m * 7) % 5 - 2) * 0.16 * (P.low || P.dry ? 0 : 1) }); return;
    }
    if (c.kind === 'bass') return this.low(s, e, at);
    if (c.kind === 'gtr' || c.kind === 'pluck') return this.string(s, e, at);
    return this.key(s, e, at);
  }

  hit(s, e, at) {
    const bank = this.banks[s.c.bank]; let z = this.choose(bank, e.lane, e.v), b = bank;
    if (!z && 'UVWIJL'.includes(e.lane)) { b = this.banks['kit:mhand']; z = b && this.choose(b, e.lane, e.v); }
    if (!z && this.banks['kit:perc']) { b = this.banks['kit:perc']; z = this.choose(b, e.lane, e.v); }
    if (!z) return;
    if ('HPO'.includes(e.lane)) for (const v of this.pool) if (v.on && v.ch === e.ch && v.lane === 'O') { v.wait = 0; v.off(ms(35)); }
    const cym = 'HOPRBC'.includes(e.lane), trim = db((s.c.lanes || {})[e.lane] || 0);
    const g = Math.min(DRUM_RMS[e.lane] * e.v ** (cym ? 1.15 : 0.95) / z.rms, (cym ? .30 : .92) / z.pk) * trim;
    const v = this.voice();
    v.start(b, z, { at, ch: e.ch, tag: e.tag, id: e.id, lane: e.lane, gL: g, dst: e.lane === 'K' ? 0 : 'SXL'.includes(e.lane) ? 1 : 'TMFUVWI'.includes(e.lane) ? 2 : 3, hold: e.d, rel: ms(e.lane === 'C' ? 160 : 40), att: 6, semi: s.c.tune ? ('KSTMF'.includes(e.lane) ? s.c.tune : 0) : 0 });
    if (e.lane === 'K') this.kickAt = { at, v: e.v };
  }
  low(s, e, at) {
    const name = s.c.bank === 'pickbass' && e.m < 25 ? 'lowpick' : s.c.bank, bank = this.banks[name] || this.banks[s.c.bank];
    const more = s.studio && this.banks[s.c.bank + '+'], m = Math.max(23, Math.min(67, e.m)), still = e.art === 'ghost' || !e.leg && e.from == null && !e.bend && !e.vib && e.d < ms(170); let z = more && still && this.choose(more, (e.art === 'ghost' ? 'ghost' : 'stac') + m, e.v), b2 = z ? more : bank; z ||= this.choose(bank, String(m), e.v); if (!z) return;
    for (const v of this.pool) if (v.on && v.ch === e.ch) v.off(ms(e.leg ? 6 : 9));
    const ghost = e.art === 'ghost', open = [28, 33, 38, 43]; let str = 0; for (let k = 0; k < 4; k++) if (m - open[k] >= 0) str = k; const fret = Math.max(0, m - open[str]);
    const a = s.amp, cut = ghost ? 420 : a.cut[0] + str * a.cut[1] + Math.max(0, 8 - fret) * a.cut[2] + (e.art === 'slap' ? 2600 : 0);
    const g = (s.studio ? (ghost ? .034 * e.v ** .8 : .092 * e.v ** 1.9) : ghost ? .046 : .082 * e.v ** 1.02) / z.rms, up = s.c.bank === 'upright';
    // The string is stopped by a hand, and that can be heard.
    if (more && e.art !== 'ghost' && !e.quiet && e.d > ms(90)) { const q = this.choose(more, 'rel' + m, .7); if (q) this.voice().start(more, q, { at: at + e.d, ch: e.ch + ':', tag: e.tag, id: e.id, key: 9, gL: .0085 * (.5 + e.v) / q.rms, semi: m - q.root, hold: ms(260), rel: ms(80), cut: 2600, att: 12 }); }
    this.voice().start(b2, z, { at, ch: e.ch, tag: e.tag, id: e.id, key: 0, gL: g, semi: m - z.root + (z.tune || 0) / 100, hold: ghost ? Math.min(e.d, ms(60)) : e.d, rel: ms(e.rel ?? a.rel), damp: e.rel || ghost ? 0 : 1, cut: s.studio ? (ghost ? 1800 : 3200 + 5200 * e.v) : cut, att: s.studio && !e.leg ? 10 : e.leg ? 90 : 36, skip: e.leg ? ms(22) : 0, glide: e.from != null ? { cents: (e.from - m) * 100, wait: ms(14), len: ms(e.gms || 62) } : null, bend: this.bends(e), fall: (up ? 1.4 : 2.6) * e.v * 1.7, vib: this.vibs(e) });
  }
  bends(e) { return e.bend ? e.bend.map(([t, c]) => [ms(t), c]) : null; }
  vibs(e) { return e.vib ? { rate: e.vib[0], cents: e.vib[1], wait: ms(e.vib[2] ?? 180), up: e.vib[3] ?? 1 } : null; }

  string(s, e, at) {
    const c = s.c; let bank = this.banks[c.bank], z = null, semi = 0, soft = 0, own = null, shook = false;
    const palm = e.art === 'palm' || e.art === 'dead', str = e.s, m = e.m, real = c.bank.startsWith('gtr:'), fretted = real || c.bank === 'lead';
    if (fretted) {
      let f = m - [40, 45, 50, 55, 59, 64][str], sh = 0;
      if (f < 0) { sh = f; f = 0; } if (f > 22) { sh = f - 22; f = 22; }
      // Several takes of every note, and never the same one on both sides (takes.mjs).
      if (c.takes && this.take == null) {
        const name = palm && this.banks.chug && str < 4 ? 'chug' : c.bank, long = e.d > ms(410), held = !palm && c.bank === 'lead' && e.vib && e.d > ms(420) ? shaken(this.banks, str, f, e.d) : null, L = held || places(this.banks, name, palm ? 'pm' : 'open', str, name === 'chug' ? Math.min(15, f) : f, long) || real && places(this.banks, 'lead', palm ? 'pm' : 'open', str, f, long);
        if (L) { const key = (held ? 'v' : name) + (palm ? 'p' : long ? 'l' : 's') + str + ':' + f, i = (s.struck ||= new Map()).get(key) || 0; s.struck.set(key, i + 1); ({ bank, z } = L[turn(L.length, i, c.side || 0, key)]); own = touch(e.ch, i, key, c.side); shook = !!held; }
      }
      if (!z && palm && this.banks.chug && str < 4) { z = this.choose(this.banks.chug, 'pm' + str + ':' + Math.min(15, f), e.v); if (z) bank = this.banks.chug; }
      if (!z && real && palm) z = this.choose(this.banks.lead, 'pm' + str + ':' + f, e.v), z && (bank = this.banks.lead);
      if (!z) z = this.choose(bank, (palm ? 'pm' : 'open') + str + ':' + f, e.v) || this.choose(bank, 'open' + str + ':' + f, e.v);
      if (!z && real) { z = this.choose(this.banks.lead, 'open' + str + ':' + f, e.v); if (z) bank = this.banks.lead; }
      if (z) semi = m - z.root + ((z.tune || 0) + (own?.cents || 0)) / 100;
      if (!palm) soft = 1;
    } else {
      z = this.choose(bank, m + 's' + str, e.v) || this.choose(bank, String(m), e.v);
      if (!z) for (let k = 1; k < 9 && !z; k++) z = this.choose(bank, (m - k) + 's' + str, e.v) || this.choose(bank, String(m - k), e.v);
      if (z) semi = m - z.root + (z.tune || 0) / 100;
    }
    if (!z) return;
    for (const v of this.pool) if (v.on && v.ch === e.ch && v.key === str) v.off(ms(e.leg ? 5 : 7));
    const dead = e.art === 'dead', acoustic = c.kind === 'pluck';
    // One recorded dynamic serves the electric. Touch changes the pick's edge as well as its level.
    const light = s.clean && palm; // the muted notes were recorded for heavy amps; through a clean one the pick would tick, so the stroke is softer
    const cut = light ? (dead ? 950 : 700 + 1500 * e.v) : dead ? 1500 : fretted ? 900 + 7600 * e.v ** 1.35 : c.bank === 'electric' ? 2600 + 8000 * e.v : 0;
    const g = (acoustic ? .070 * e.v ** 1.1 : .060 * e.v ** 0.9) / z.rms * (dead ? .55 : palm ? .9 : 1);
    const pan = c.spread ? (str - 2.5) * c.spread : 0;
    this.voice().start(bank, z, { at, ch: e.ch, tag: e.tag, id: e.id, key: str, gL: g * (1 - pan), gR: g * (1 + pan), semi, hold: dead ? Math.min(e.d, ms(38)) : e.d, rel: ms(e.rel ?? (palm ? 30 : 55)), damp: e.rel || palm ? 0 : 1, cut: cut * (own?.edge || 1), att: e.leg ? 160 : light ? ms(dead ? 1.5 : 3) : 20, skip: e.leg ? ms(28) : 0, glide: e.from != null ? { cents: (e.from - m) * 100, wait: ms(e.gwait ?? 10), len: ms(e.gms || 90) } : null, bend: this.bends(e), vib: shook ? null : this.vibs(e), fall: soft ? 5 * e.v ** 2 : 0 });
  }
  key(s, e, at) {
    const c = s.c.bank === 'piano+' ? { ...s.c, bank: 'piano' } : s.c, bank = this.banks[s.c.bank], art = c.bank === 'strings' ? (e.art || 'sus') : '', touch = Math.min(1, e.v * (c.touch || 1)); // how hard the key is struck decides the colour, the mix decides the loudness
    let z = null, m = e.m; for (let k = 0; k < 13 && !z; k++) z = this.choose(bank, art + (m - k), touch) || this.choose(bank, art + (m + k), touch);
    if (!z) return;
    for (const v of this.pool) if (v.on && v.ch === e.ch && (v.key === m || c.mono)) v.off(ms(c.mono ? 22 : 40));
    const pan = c.bank === 'piano' ? 0 : c.bank === 'ep' ? (m - 62) * 0.006 : 0, base = { piano: .064, ep: .058, strings: .05, sax: .075 }[c.bank] || .06;
    const g = base * e.v ** (c.bank === 'strings' ? 0.7 : 1.15) / z.rms * 10 ** (-(m - 60) * (c.bank === 'piano' ? 0.004 : 0.002));
    if (s.c.bank === 'piano+' && e.d > ms(60)) { const q = this.choose(bank, 'rel' + m, .7); if (q) this.voice().start(bank, q, { at: at + e.d, ch: e.ch + ':', tag: e.tag, id: e.id, key: -m, gL: g * 10 ** ((q.gain ?? -37) / 20), gR: g * 10 ** ((q.gain ?? -37) / 20), semi: 0, hold: ms(420), rel: ms(80), att: 12 }); }
    const loop = art === 'sus' ? [ms(900), Math.min(z.len - 400, ms(2150)), ms(220)] : c.bank === 'sax' && z.len > ms(1500) ? [ms(700), Math.min(z.len - 400, ms(1500)), ms(180)] : null;
    this.voice().start(bank, z, { at, ch: e.ch, tag: e.tag, id: e.id, key: m, gL: g * (1 - pan), gR: g * (1 + pan), semi: m - z.root + (z.tune || 0) / 100, hold: e.d, rel: ms(e.rel ?? c.rel ?? (c.bank === 'piano' ? (m > 88 ? 900 : 130 - (m - 60) * 1.1) : c.bank === 'ep' ? 110 : c.bank === 'strings' ? 380 : 90)), damp: e.rel || c.rel || m > 88 ? 0 : c.bank === 'piano' || c.bank === 'ep' ? 2 : 0, cut: c.cut ? c.cut * (0.5 + e.v) : 0, dark: .25, att: c.bank === 'strings' && art === 'sus' ? ms(60) : 14, loop, vib: this.vibs(e), bend: this.bends(e), glide: e.from != null ? { cents: (e.from - m) * 100, wait: 0, len: ms(e.gms || 70) } : null, swell: e.swell ? ms(e.swell) : 0 });
  }

  // Mute without a click and without touching anyone else's timing.
  mute(ch, on, t = 60) { const s = this.ch[ch]; if (s) { s.want = on ? 0 : 1; s.slew = 1 - Math.exp(-1 / (t * 0.001 * SR / 3)); } }

  /** Where somebody stands on your stage: louder or quieter than the mix has them, and further left or right. It is heard at once, and a muted player stays muted. */
  lift(ch, dB = 0, pan = 0, t = 40) { const s = this.ch[ch]; if (!s) return; s.liftTo = db(dB); s.leanTo = Math.max(-1, Math.min(1, pan || 0)); s.lifted ??= t <= 1 ? s.liftTo : 1; s.lean ??= t <= 1 ? s.leanTo : 0; s.move = 1 - Math.exp(-1 / (t * .001 * SR / 3)); }

  process(outL, outR, tap = null) { this.play(tap); this.desk(outL, outR, tap); }
  /** Everybody's own sound, added up three ways: straight, for the first echoes, and for the room. */
  play(tap = null) {
    const end = this.frame + BLOCK, q = this.q;
    while (this.head < q.length && q[this.head].f < end) { const e = q[this.head++]; this.fire(e, Math.max(0, e.f - this.frame)); }
    if (this.head > 512) { this.q = q.slice(this.head); this.head = 0; }
    const { sL, sR, eL, eR, rL, rR, b } = this;
    sL.fill(0); sR.fill(0); eL.fill(0); eR.fill(0); rL.fill(0); rR.fill(0);
    for (const name in this.ch) {
      const s = this.ch[name];
      if (s.live <= 0) { if (tap && tap[name]) tap[name](this.zero, this.zero); continue; } s.live -= BLOCK;
      const L = b[0], R = b[1]; L.fill(0); R.fill(0);
      const kind = s.c.kind;
      if (kind === 'drums') {
        for (let k = 2; k < 10; k++) b[k].fill(0);
        let ring = false;
        for (const v of this.pool) if (v.on && v.ch === name) { v.render(b[2 + v.dst * 2], b[3 + v.dst * 2], BLOCK); ring = true; }
        if (ring) s.live = SR * 8;
        ['K', 'S', 'T', 'C'].forEach((k, j) => { s.sub[k][0].run(b[2 + j * 2]); s.sub[k][1].run(b[3 + j * 2]); });
        for (let i = 0; i < BLOCK; i++) { L[i] = b[2][i] + b[4][i] + b[6][i]; R[i] = b[3][i] + b[5][i] + b[7][i]; }
        const pl = b[10], pr = b[11]; pl.set(L); pr.set(R); s.par.run(pl, pr); s.punch.run(L, R);
        const pk = s.c.par ?? 0.30, cg = db(s.c.cym ?? 6);
        for (let i = 0; i < BLOCK; i++) {
          L[i] = clip(L[i] + pl[i] * pk, .55, .85); R[i] = clip(R[i] + pr[i] * pk, .55, .85);
          const cl = clip(b[8][i] * cg, .22, .36), cr = clip(b[9][i] * cg, .22, .36);
          b[2][i] = L[i] * .42 + cl * .15; b[3][i] = R[i] * .42 + cr * .15;
          L[i] += cl; R[i] += cr;
        }
      } else if (kind === 'organ') { if (s.org.run(L, R)) s.live = SR * 8; }
      else if (kind === 'synth') {
        for (const v of this.syn) if (v.on && v.ch === name) { v.render(L, R, BLOCK); s.live = SR * 8; }
        if (!PATCH[s.c.patch || 'pad'].low && !PATCH[s.c.patch || 'pad'].dry) for (let i = 0; i < BLOCK; i++) {
          s.cl[s.cw] = 0.5 * (L[i] + R[i]); s.cp = (s.cp + 0.55 / SR) % 1;
          for (let k = 0; k < 2; k++) { const d = 480 + 190 * Math.sin(TAU * (s.cp + k * .25)), j = d | 0, f = d - j, x = s.cl[(s.cw - j) & 2047] * (1 - f) + s.cl[(s.cw - j - 1) & 2047] * f; if (k) R[i] = R[i] * .75 + x * .55; else L[i] = L[i] * .75 + x * .55; }
          s.cw = (s.cw + 1) & 2047;
        }
      } else {
        const mono = kind === 'bass' || kind === 'gtr';
        for (const v of this.pool) if (v.on && (v.ch === name || v.ch === name + ':')) { v.render(L, mono ? null : R, BLOCK); s.live = SR * 8; }
        if (kind === 'bass') s.studio ? this.bassRoom(s, L) : this.bassAmp(s, L), R.set(L);
        if (kind === 'gtr') this.guitarAmp(s, name, L), R.set(L);
        if (s.amped) { for (let i = 0; i < BLOCK; i++) L[i] = .5 * (L[i] + R[i]); this.guitarAmp(s, name, L); R.set(L); }
        if (s.c.trem) for (let i = 0; i < BLOCK; i++) { s.tp = ((s.tp || 0) + s.c.trem[0] / SR) % 1; const t = s.c.trem[1] * Math.sin(TAU * s.tp); L[i] *= 1 + t; R[i] *= 1 - t; }
      }
      s.eq[0].run(L); if (kind === 'bass' || kind === 'gtr') R.set(L); else s.eq[1].run(R);
      if (s.comp) s.comp.run(L, R);
      if (s.hold) s.hold.run(L, R);
      const wide = s.width, dr = kind === 'drums'; let pk = 0; if (s.liftTo != null) { const k = 1 - (1 - s.move) ** BLOCK; s.was = s.lifted; s.lifted += (s.liftTo - s.lifted) * k; s.lean += (s.leanTo - s.lean) * k; s.bl = Math.cos((s.lean + 1) * Math.PI / 4) * Math.SQRT2; s.br = Math.sin((s.lean + 1) * Math.PI / 4) * Math.SQRT2; }
      for (let i = 0; i < BLOCK; i++) {
        s.g += (s.want - s.g) * s.slew;
        const g = s.gain * s.g * (s.liftTo != null ? s.was + (s.lifted - s.was) * i / BLOCK : 1), m = .5 * (L[i] + R[i]), d = .5 * (L[i] - R[i]) * wide;
        const l = (m + d) * g * s.pl * (s.bl ?? 1), r = (m - d) * g * s.pr * (s.br ?? 1);
        L[i] = l; R[i] = r; sL[i] += l; sR[i] += r; eL[i] += l * s.er; eR[i] += r * s.er;
        if (dr) { rL[i] += b[2][i] * g * s.send; rR[i] += b[3][i] * g * s.send; } else { rL[i] += l * s.send; rR[i] += r * s.send; }
        const a = Math.abs(l); if (a > pk) pk = a;
      }
      this.meter[name] = Math.max(pk, (this.meter[name] || 0) * .97);
      if (tap && tap[name]) tap[name](L, R);
    }
    this.frame = end;
  }
  /** One room and one master for everybody. */
  desk(outL, outR, tap = null) {
    const { sL, sR, eL, eR, rL, rR } = this;
    this.early.run(eL, eR, sL, sR);
    if (this.room) this.room.run(rL, rR, sL, sR, this.wet);
    outL.set(sL); outR.set(sR);
    if (tap && tap.pre) tap.pre(outL, outR);
    this.master.run(outL, outR);
  }

  bassAmp(s, x) {
    const a = s.amp;
    if (this.kickAt) { this.kick = Math.max(this.kick, this.kickAt.v); this.kickAt = null; }
    const low = this.b[2];
    if (a.split) {
      low.set(x); s.split.run(low);
      for (let i = 0; i < BLOCK; i++) {
        const lo = low[i], ed = x[i] - lo, al = Math.abs(lo), ae = Math.abs(ed);
        s.le += (al - s.le) * (al > s.le ? 1.73e-3 : 1.3e-4); s.ee += (ae - s.ee) * (ae > s.ee ? 5.2e-3 : 2.2e-4);
        const as = Math.tanh(a.drive * ed + .1 * a.drive * ed * ed) / a.drive;
        x[i] = lo / (1 + 2.4 * s.le) + (.18 * ed + a.edge * as) / (1 + 1.6 * s.ee);
      }
    }
    s.post.run(x);
    for (let i = 0; i < BLOCK; i++) { this.kick *= 0.99975; x[i] *= 1 / (1 + .20 * this.kick); }
  }
  /** A direct box and a miked amp, the way a bass is usually recorded: the string stays clean underneath, the amp and its speaker give the character. */
  bassRoom(s, x) {
    const r = s.c.rig, lo = this.b[2], y = this.b[3], n = s.studio.norm * (r.mic ?? 1), d = r.di ?? .5;
    if (this.kickAt) { this.kick = Math.max(this.kick, this.kickAt.v); this.kickAt = null; }
    s.hand.run(x, x); lo.set(x); s.di.run(lo); y.set(x); s.pre.run(y); for (let i = 0; i < BLOCK; i++) y[i] *= r.drive;
    s.studio(y, s.out); for (let i = 0; i < BLOCK; i++) x[i] = lo[i] * d + s.out[i] * n;
    s.after.run(x); s.glue.run(x, x);
    for (let i = 0; i < BLOCK; i++) { this.kick *= 0.99975; x[i] *= 1 / (1 + (r.duck ?? .2) * this.kick); }
  }
  guitarAmp(s, name, x) {
    const rig = s.c.rig, amp = this.amps[name];
    s.pre.run(x);
    const d = rig.drive;
    let e = 0; for (let i = 0; i < BLOCK; i++) { x[i] *= d; const a = Math.abs(x[i]); if (a > e) e = a; }
    if (amp) { amp(x, s.out); x.set(s.out); }
    if (rig.gate) { const open = e > rig.gate; for (let i = 0; i < BLOCK; i++) { s.gate += ((open ? 1 : 0) - s.gate) * (open ? .02 : .0009); x[i] *= s.gate; } }
    s.post.run(x);
    const mk = db(rig.mk || 0); for (let i = 0; i < BLOCK; i++) x[i] *= mk;
  }
}
