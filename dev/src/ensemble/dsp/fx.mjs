// Block DSP for the Ensemble stage. No allocation while processing.
import { SR } from './bank.mjs';

export const BLOCK = 128;
export const db = d => Math.pow(10, d / 20);

function coef([type, f, q = 0.707, g = 0]) {
  const w = 2 * Math.PI * Math.min(f, SR * 0.46) / SR, c = Math.cos(w), s = Math.sin(w);
  const A = Math.pow(10, g / 40), al = s / (2 * q);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'pk') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = b1; a2 = 1 - al / A; }
  else {
    const k = 2 * Math.sqrt(A) * al, hi = type === 'hs' ? 1 : -1;
    b0 = A * ((A + 1) + hi * (A - 1) * c + k); b1 = -2 * hi * A * ((A - 1) + hi * (A + 1) * c);
    b2 = A * ((A + 1) + hi * (A - 1) * c - k);
    a0 = (A + 1) - hi * (A - 1) * c + k; a1 = 2 * hi * ((A - 1) - hi * (A + 1) * c); a2 = (A + 1) - hi * (A - 1) * c - k;
  }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}

// A series of biquads on one signal.
export class Eq {
  constructor(bands = []) {
    this.c = bands.map(coef);
    this.z = new Float64Array(bands.length * 2);
  }
  run(x, n = BLOCK) {
    for (let k = 0; k < this.c.length; k++) {
      const [b0, b1, b2, a1, a2] = this.c[k];
      let z1 = this.z[2 * k], z2 = this.z[2 * k + 1];
      for (let i = 0; i < n; i++) {
        const v = x[i], y = b0 * v + z1;
        z1 = b1 * v - a1 * y + z2;
        z2 = b2 * v - a2 * y;
        x[i] = y;
      }
      this.z[2 * k] = Math.abs(z1) < 1e-20 ? 0 : z1;
      this.z[2 * k + 1] = Math.abs(z2) < 1e-20 ? 0 : z2;
    }
  }
}

export class Comp {
  constructor({ th = -18, ratio = 2.5, att = 10, rel = 110, mk = 0, knee = 6, sc = 0 } = {}) {
    Object.assign(this, { th, ratio, mk: db(mk), knee });
    this.a = 1 - Math.exp(-1 / (att * 0.001 * SR));
    this.r = 1 - Math.exp(-1 / (rel * 0.001 * SR));
    this.env = 0; this.g = 1; this.gr = 0;
    this.sc = sc ? [new Eq([['hp', sc]]), new Eq([['hp', sc]])] : null;
    this.t = [new Float32Array(BLOCK), new Float32Array(BLOCK)];
  }
  run(L, R, n = BLOCK) {
    let kl = L, kr = R;
    if (this.sc) {
      [kl, kr] = this.t; kl.set(L); kr.set(R);
      this.sc[0].run(kl, n); this.sc[1].run(kr, n);
    }
    let env = this.env, g = this.g;
    const s = 1 - 1 / this.ratio;
    for (let i = 0; i < n; i++) {
      const a = Math.max(Math.abs(kl[i]), Math.abs(kr[i]));
      env += (a - env) * (a > env ? this.a : this.r);
      if ((i & 15) === 0) {
        const over = 20 * Math.log10(env + 1e-9) - this.th;
        const o = over <= -this.knee / 2 ? 0 : over >= this.knee / 2 ? over : (over + this.knee / 2) ** 2 / (2 * this.knee);
        this.gr = -o * s;
        g = db(this.gr) * this.mk;
      }
      this.g += (g - this.g) * 0.02;
      L[i] *= this.g; if (R !== L) R[i] *= this.g;
    }
    this.env = env < 1e-12 ? 0 : env;
  }
}

export function clip(x, th, top) {
  const a = Math.abs(x);
  if (a <= th) return x;
  const y = th + (top - th) * Math.tanh((a - th) / (top - th));
  return x < 0 ? -y : y;
}

// Shared early reflections. Cross-fed taps place every player in one room.
/** Levels a part against its own recent loudness, so stabs come down and tails come up while a louder chorus stays louder.
    A usual compressor has a fixed line to cross and would need setting again for every sound. */
export class Hold {
  constructor({ ratio = 2, att = 12, rel = 140, lift = 5, cut = 9, slow = 3 } = {}) { this.k = 1 - 1 / ratio; this.a = 1 - Math.exp(-1 / (att * .001 * SR)); this.r = 1 - Math.exp(-1 / (rel * .001 * SR)); this.lift = lift; this.cut = cut; this.slow = slow * SR / BLOCK; this.e = 0; this.avg = 0; this.n = 0; this.g = 1; }
  run(L, R, n = BLOCK) {
    let sum = 0; for (let i = 0; i < n; i++) sum += Math.max(L[i] * L[i], R[i] * R[i]);
    const p = sum / n; if (p > 1e-9 && (!this.n || p > this.avg * .01)) { this.n = Math.min(this.slow, this.n + 1); this.avg += (p - this.avg) / Math.max(24, this.n); } // the first moments never set the level on their own
    // The volume moves in small steps with a straight line between them, never faster than about 1 dB a millisecond, so it cannot click.
    for (let o = 0; o < n; o += 32) { let e = this.e; for (let i = o; i < o + 32; i++) { const x = Math.max(L[i] * L[i], R[i] * R[i]); e += (x - e) * (x > e ? this.a : this.r); } this.e = e;
      let want = 1; if (this.n > 24) { const over = 10 * Math.log10((e + 1e-12) / this.avg), low = Math.max(0, Math.min(1, (over + 36) / 14)); want = 10 ** (Math.max(-this.cut, Math.min(this.lift * low, -over * this.k)) / 20); }
      const g0 = this.g, g = Math.max(g0 * .925, Math.min(g0 * 1.02, want)); for (let i = 0; i < 32; i++) { const q = g0 + (g - g0) * (i + 1) / 32; L[o + i] *= q; R[o + i] *= q; } this.g = g; }
  }
}
export class Early {
  constructor() {
    this.n = 4096; this.L = new Float32Array(this.n); this.R = new Float32Array(this.n); this.w = 0;
    this.eq = [new Eq([['hp', 180], ['lp', 5200]]), new Eq([['hp', 180], ['lp', 5200]])];
    this.taps = [[9, .30, 0, 1], [13, .26, 1, -1], [18, .22, 0, 1], [23, .19, 1, 1], [29, .15, 0, -1], [35, .12, 1, 1]]
      .map(([ms, g, x, s]) => [Math.round(ms * SR / 1000), g * s, x]);
  }
  run(L, R, oL, oR) {
    this.eq[0].run(L); this.eq[1].run(R);
    const m = this.n - 1;
    for (let i = 0; i < BLOCK; i++) {
      const w = (this.w + i) & m;
      this.L[w] = L[i]; this.R[w] = R[i];
      let l = 0, r = 0;
      for (let k = 0; k < 6; k++) {
        const t = this.taps[k], p = (w - t[0]) & m;
        if (t[2]) { l += this.R[p] * t[1]; r += this.L[p] * t[1]; } else { l += this.L[p] * t[1]; r += this.R[p] * t[1]; }
      }
      oL[i] += l; oR[i] += r;
    }
    this.w = (this.w + BLOCK) & m;
  }
}

// In-place radix-2 FFT with a fixed size and tables.
class FFT {
  constructor(n) {
    this.n = n;
    this.cos = new Float32Array(n / 2); this.sin = new Float32Array(n / 2);
    for (let i = 0; i < n / 2; i++) { this.cos[i] = Math.cos(2 * Math.PI * i / n); this.sin[i] = Math.sin(2 * Math.PI * i / n); }
    this.rev = new Uint32Array(n);
    const bits = Math.log2(n);
    for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b); this.rev[i] = r; }
  }
  run(re, im, inv) {
    const n = this.n;
    for (let i = 0; i < n; i++) { const j = this.rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const h = len >> 1, st = n / len;
      for (let i = 0; i < n; i += len) for (let k = 0, t = 0; k < h; k++, t += st) {
        const wr = this.cos[t], wi = inv ? this.sin[t] : -this.sin[t];
        const a = i + k, b = a + h, xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }
}

// True-stereo partitioned convolution. The spectral products are spread over
// eight audio blocks so no single block carries the room. The extra block of
// latency acts as pre-delay.
export class Room {
  constructor(ir, { t60 = 0.75, native = 1.044, hop = 1024 } = {}) {
    this.hop = hop; this.fft = new FFT(hop * 2);
    const k = 6.9078 * Math.max(0, 1 / t60 - 1 / native);
    const len = Math.min(ir[0].length, Math.round((t60 * 1.15 + 0.05) * SR));
    this.P = Math.ceil(len / hop);
    const F = hop + 1, shape = (ch, j) => ch[j] * Math.exp(-k * j / SR) * (j > len - 2400 ? (len - j) / 2400 : 1);
    // Rooms are recorded at any level. Unit energy makes `wet` mean what it says.
    const kept = (ir.made ||= new Map()), key = t60 + ':' + native + ':' + hop; // a second set of instruments shares the room it already has
    let e = 0; if (!kept.has(key)) for (const ch of ir) for (let j = 0; j < len; j++) e += shape(ch, j) ** 2; const unit = Math.SQRT2 / Math.sqrt(e || 1);
    if (!kept.has(key)) kept.set(key, ir.map(ch => {
      const parts = [];
      for (let p = 0; p < this.P; p++) {
        const re = new Float32Array(hop * 2), im = new Float32Array(hop * 2);
        for (let i = 0; i < hop && p * hop + i < len; i++) {
          re[i] = shape(ch, p * hop + i) * unit;
        }
        this.fft.run(re, im, false);
        parts.push([re.slice(0, F), im.slice(0, F)]);
      }
      return parts;
    })); this.H = kept.get(key);
    const spec = () => Array.from({ length: this.P }, () => [new Float32Array(F), new Float32Array(F)]);
    this.X = [spec(), spec()];
    this.in = [new Float32Array(hop * 2), new Float32Array(hop * 2)];
    this.acc = [[new Float32Array(F), new Float32Array(F)], [new Float32Array(F), new Float32Array(F)]];
    this.out = [new Float32Array(hop), new Float32Array(hop)];
    this.re = new Float32Array(hop * 2); this.im = new Float32Array(hop * 2);
    this.eq = [new Eq([['hp', 155], ['lp', 6430]]), new Eq([['hp', 155], ['lp', 6430]])];
    this.head = 0; this.pos = 0; this.step = Math.ceil(this.P / (hop / BLOCK - 2));
    this.todo = this.P;
  }
  mul(p) {
    const F = this.hop + 1, at = (this.head - p + this.P) % this.P;
    const [lr, li] = this.X[0][at], [rr, ri] = this.X[1][at];
    for (let o = 0; o < 2; o++) {
      const [ar, ai] = this.acc[o], [hr, hi] = this.H[o][p], [gr, gi] = this.H[2 + o][p];
      for (let i = 0; i < F; i++) {
        ar[i] += lr[i] * hr[i] - li[i] * hi[i] + rr[i] * gr[i] - ri[i] * gi[i];
        ai[i] += lr[i] * hi[i] + li[i] * hr[i] + rr[i] * gi[i] + ri[i] * gr[i];
      }
    }
  }
  run(L, R, oL, oR, wet) {
    const h = this.hop, F = h + 1;
    this.eq[0].run(L); this.eq[1].run(R);
    for (let i = 0; i < BLOCK; i++) {
      this.in[0][h + this.pos + i] = L[i]; this.in[1][h + this.pos + i] = R[i];
      oL[i] += this.out[0][this.pos + i] * wet; oR[i] += this.out[1][this.pos + i] * wet;
    }
    for (let e = Math.min(this.P, this.todo + this.step); this.todo < e; this.todo++) this.mul(this.todo);
    this.pos += BLOCK;
    if (this.pos < h) return;
    this.pos = 0;
    while (this.todo < this.P) this.mul(this.todo++);
    const { re, im } = this;
    for (let o = 0; o < 2; o++) {
      const [ar, ai] = this.acc[o];
      for (let i = 0; i < F; i++) { re[i] = ar[i]; im[i] = ai[i]; }
      for (let i = 1; i < h; i++) { re[2 * h - i] = ar[i]; im[2 * h - i] = -ai[i]; }
      this.fft.run(re, im, true);
      for (let i = 0; i < h; i++) this.out[o][i] = re[h + i];
      ar.fill(0); ai.fill(0);
    }
    this.head = (this.head + 1) % this.P;
    for (let c = 0; c < 2; c++) {
      re.set(this.in[c]); im.fill(0);
      this.fft.run(re, im, false);
      const [xr, xi] = this.X[c][this.head];
      for (let i = 0; i < F; i++) { xr[i] = re[i]; xi[i] = im[i]; }
      this.in[c].copyWithin(0, h);
    }
    this.todo = 0;
  }
}

// Bus glue, gentle tape curve at twice the rate, then a lookahead limiter that
// watches interpolated peaks.
export class Master {
  constructor({ gain = 1, ceil = -1.4 } = {}) {
    this.gain = gain; this.ceil = db(ceil);
    this.glue = new Comp({ th: -15, ratio: 1.8, att: 14, rel: 140, mk: 1.2, sc: 110 });
    this.eq = [0, 1].map(() => new Eq([['hp', 26], ['pk', 65, .85, .6], ['pk', 220, 1, -.8], ['pk', 2800, .85, .4], ['lp', 16500]]));
    this.la = 192; this.d = [new Float32Array(this.la), new Float32Array(this.la)]; this.g = new Float32Array(this.la).fill(1);
    this.w = 0; this.env = 1; this.h = [[0, 0, 0, 0], [0, 0, 0, 0]];
    this.rel = 1 - Math.exp(-1 / (0.060 * SR)); this.min = 1; this.last = [0, 0];
  }
  tape(x, c) {
    const m = 0.5 * (x + this.last[c]); this.last[c] = x;
    const f = v => { const u = v * 1.1 + 0.012; return (u - u * u * u / (3 + 6 * u * u)) / 1.1 - 0.0109; };
    return 0.5 * f(m) + 0.5 * f(x);
  }
  run(L, R) {
    this.glue.run(L, R);
    this.eq[0].run(L); this.eq[1].run(R);
    const { la, d, g } = this;
    for (let i = 0; i < BLOCK; i++) {
      let need = 1;
      for (let c = 0; c < 2; c++) {
        const b = c ? R : L, x = this.tape(b[i] * this.gain, c), h = this.h[c];
        h[0] = h[1]; h[1] = h[2]; h[2] = h[3]; h[3] = x;
        const a = Math.max(Math.abs(x), Math.abs(-0.0625 * h[0] + 0.5625 * h[1] + 0.5625 * h[2] - 0.0625 * h[3]) * 1.02,
          Math.abs(-0.0547 * h[0] + 0.8672 * h[1] + 0.2266 * h[2] - 0.0391 * h[3]), Math.abs(-0.0391 * h[0] + 0.2266 * h[1] + 0.8672 * h[2] - 0.0547 * h[3]));
        if (a > this.ceil) need = Math.min(need, this.ceil / a);
        b[i] = d[c][this.w]; d[c][this.w] = x;
      }
      g[this.w] = need;
      this.w = (this.w + 1) % la;
      if (need < this.min) { this.min = need; this.hold = la; }
      else if (--this.hold <= 0) { let m = 1; for (let k = 0; k < la; k++) if (g[k] < m) m = g[k]; this.min = m; this.hold = la >> 2; }
      this.env = this.min < this.env ? this.env + (this.min - this.env) * 0.045 : this.env + (this.min - this.env) * this.rel;
      const out = this.env;
      L[i] = Math.max(-this.ceil, Math.min(this.ceil, L[i] * out)); R[i] = Math.max(-this.ceil, Math.min(this.ceil, R[i] * out));
    }
  }
}

// Ninety-one tonewheels, drawbars, percussion, a driven tube stage and two
// rotors. The leslie gives the held chord its movement.
export class Organ {
  constructor() {
    this.ph = new Float32Array(128); this.amp = new Float32Array(128); this.want = new Float32Array(128);
    this.inc = new Float32Array(128);
    for (let m = 0; m < 128; m++) this.inc[m] = 440 * 2 ** ((m - 69) / 12) / SR;
    this.keys = new Map(); this.sin = new Float32Array(4097);
    for (let i = 0; i <= 4096; i++) this.sin[i] = Math.sin(2 * Math.PI * i / 4096);
    this.off = [-12, 7, 0, 12, 19, 24, 28, 31, 36]; this.bars = [8, 8, 8, 0, 0, 0, 0, 0, 0];
    this.perc = 0; this.percAmp = 0; this.click = 0; this.seed = 7;
    this.lp = 0; this.fast = 0; this.sp = [0.8, 0.7]; this.rot = [0, 0.3];
    this.dl = new Float32Array(2048); this.dw = 0; this.x = new Eq([['hp', 800], ['hp', 800]]); this.y = new Eq([['lp', 800], ['lp', 800]]);
    this.hi = new Float32Array(BLOCK); this.lo = new Float32Array(BLOCK); this.m = new Float32Array(BLOCK);
    this.tone = new Eq([['hp', 60], ['pk', 1100, .8, -1.5], ['pk', 2600, .8, -2.5], ['lp', 5600]]);
    this.vol = 1; this.v = 1;
  }
  set(k, vel, on) {
    if (on) { if (!this.keys.size) this.percAmp = this.perc * vel; this.keys.set(k, vel); this.click = Math.max(this.click, 0.5 * vel); }
    else this.keys.delete(k);
    this.want.fill(0);
    let n = 0;
    for (const [key, v] of this.keys) {
      n++;
      for (let b = 0; b < 9; b++) {
        if (!this.bars[b]) continue;
        let w = key + this.off[b]; while (w > 102) w -= 12; while (w < 24) w += 12;
        this.want[w] += (10 ** ((this.bars[b] - 8) * 3 / 20)) * (0.55 + 0.45 * v);
      }
    }
    this.poly = 1 / Math.sqrt(Math.max(1, n)) ** 0.8;
  }
  run(oL, oR) {
    const m = this.m; m.fill(0);
    let any = this.keys.size > 0;
    for (let w = 24; w < 103; w++) {
      const t = this.want[w] * (this.poly || 1);
      let a = this.amp[w];
      if (!t && a < 1e-5) { this.amp[w] = 0; continue; }
      any = true;
      let p = this.ph[w]; const inc = this.inc[w];
      for (let i = 0; i < BLOCK; i++) {
        a += (t - a) * 0.004; p += inc; if (p >= 1) p -= 1;
        const f = p * 4096, j = f | 0;
        m[i] += a * (this.sin[j] + (this.sin[j + 1] - this.sin[j]) * (f - j));
      }
      this.ph[w] = p; this.amp[w] = a;
    }
    if (!any && this.quiet > 40) return false;
    this.quiet = any ? 0 : (this.quiet || 0) + 1;
    const drive = this.push || 1.5;
    for (let i = 0; i < BLOCK; i++) {
      if (this.click > 1e-4) { this.seed = (this.seed * 16807) % 2147483647; m[i] += (this.seed / 1073741823 - 1) * this.click * 0.10; this.click *= 0.985; }
      this.v += (this.vol - this.v) * 0.0004;
      const x = m[i] * 0.17 * drive * this.v;
      m[i] = Math.tanh(x + 0.08 * x * x) / drive;
    }
    this.tone.run(m);
    this.hi.set(m); this.lo.set(m); this.x.run(this.hi); this.y.run(this.lo);
    const tgt = this.fast ? [6.7, 5.8] : [0.82, 0.68];
    this.sp[0] += (tgt[0] - this.sp[0]) * 0.0045; this.sp[1] += (tgt[1] - this.sp[1]) * 0.0011;
    for (let i = 0; i < BLOCK; i++) {
      this.rot[0] = (this.rot[0] + this.sp[0] / SR) % 1; this.rot[1] = (this.rot[1] + this.sp[1] / SR) % 1;
      this.dl[this.dw] = this.hi[i];
      for (let c = 0; c < 2; c++) {
        const a = Math.cos(2 * Math.PI * (this.rot[0] + (c ? 0.27 : 0))), dly = 24 + 15 * (1 + a);
        const di = dly | 0, fr = dly - di;
        const s = this.dl[(this.dw - di) & 2047] * (1 - fr) + this.dl[(this.dw - di - 1) & 2047] * fr;
        const b = Math.cos(2 * Math.PI * (this.rot[1] + (c ? 0.25 : 0)));
        (c ? oR : oL)[i] += s * (0.80 + 0.22 * a) + this.lo[i] * (0.90 + 0.12 * b);
      }
      this.dw = (this.dw + 1) & 2047;
    }
    return true;
  }
}
