// Shared Room DSP (C4 single source of truth: live FDN adapter in 08-iv-band-engine.js + static convolution adapter in partner.js)
const REVERBS = {
  room: { scale: 0.85, pre: 0.008, er: 0.55, t60: [0.6, 1.5], damp: [0.32, 0.5], hp: 200, lp: 7000 },
  plate: { scale: 0.7, pre: 0.012, er: 0.15, t60: [1.2, 2.6], damp: [0.18, 0.32], hp: 300, lp: 10000 },
  hall: { scale: 1.6, pre: 0.028, er: 0.4, t60: [1.6, 3.4], damp: [0.3, 0.45], hp: 180, lp: 6500 },
};
const LEAD_PRE = 0.022;
const ROOM_TRIM = { room: 0.97, plate: 0.917, hall: 0.97 };
const roomWet = (amount, type) => (0.45 + clamp(amount, 0, 1) * 0.8) * (ROOM_TRIM[type] || 0.97);

/** Short stereo early reflections: the sound of the kit in a room, and shared early reflections for FDN + partner IR. */
class DrumRoom {
  constructor() {
    this.size = Math.round(0.04 * SR);
    this.buf = new Float32Array(this.size); this.w = 0;
    const tl = [2.9, 6.7, 10.8, 15.9, 21.7, 28.3], tr = [3.8, 8.1, 12.6, 17.8, 24.4, 31.0];
    const g = [0.55, 0.42, 0.33, 0.26, 0.2, 0.15];
    this.tl = tl.map((m) => Math.round((m / 1000) * SR)); this.tr = tr.map((m) => Math.round((m / 1000) * SR)); this.g = g;
    this.hp = bq('hp', 180, 0.7); this.lpL = bq('lp', 6500, 0.6); this.lpR = bq('lp', 6200, 0.6);
  }
  /** Adds reflections of (srcL, srcR) — or of L, R themselves — into L, R. */
  process(L, R, n, amt, srcL, srcR) {
    const buf = this.buf, size = this.size;
    const sL = srcL || L, sR = srcR || R;
    for (let i = 0; i < n; i++) {
      buf[this.w] = this.hp.run((sL[i] + sR[i]) * 0.5);
      let l = 0, r = 0;
      for (let j = 0; j < 6; j++) {
        let a = this.w - this.tl[j]; if (a < 0) a += size;
        let b = this.w - this.tr[j]; if (b < 0) b += size;
        l += buf[a] * this.g[j]; r += buf[b] * this.g[j];
      }
      L[i] += this.lpL.run(l) * amt; R[i] += this.lpR.run(r) * amt;
      if (++this.w >= size) this.w = 0;
    }
  }
}

/** Shared wooden studio live-room early reflections (6 cross-ear taps, 9..37 ms, 180-5200 Hz). */
class LiveRoomER {
  constructor() {
    this.size = Math.round(0.044 * SR);
    this.bL = new Float32Array(this.size); this.bR = new Float32Array(this.size); this.w = 0;
    this.tl = [9.1, 13.4, 18.2, 23.7, 29.3, 35.1].map((m) => Math.round((m / 1000) * SR));
    this.tr = [10.3, 14.8, 19.6, 25.1, 31.0, 36.8].map((m) => Math.round((m / 1000) * SR));
    this.g = [0.22, -0.17, 0.14, -0.11, 0.085, -0.065];
    this.hpL = bq('hp', 180, 0.7); this.hpR = bq('hp', 180, 0.7);
    this.lpL = bq('lp', 5200, 0.65); this.lpR = bq('lp', 5200, 0.65);
  }
  process(L, R, n, amt, sL, sR) {
    if (amt <= 0.001) return;
    const bL = this.bL, bR = this.bR, sz = this.size, tl = this.tl, tr = this.tr, g = this.g;
    for (let i = 0; i < n; i++) {
      bL[this.w] = this.hpL.run(sL[i]); bR[this.w] = this.hpR.run(sR[i]);
      let l = 0, r = 0;
      for (let j = 0; j < 6; j++) {
        let a = this.w - tl[j]; if (a < 0) a += sz;
        let b = this.w - tr[j]; if (b < 0) b += sz;
        // Alternate ipsilateral and cross-ear taps for realistic wooden room width
        const xl = (j & 1) ? bR[a] : bL[a], xr = (j & 1) ? bL[b] : bR[b];
        l += xl * g[j]; r += xr * g[j];
      }
      L[i] += this.lpL.run(l) * amt; R[i] += this.lpR.run(r) * amt;
      if (++this.w >= sz) this.w = 0;
    }
  }
}

/** 8-line feedback delay network with stereo injection, early reflections and slowly modulated
 *  delay lengths (live AudioWorklet adapter) or still delay lengths (static convolution IR adapter). */
class Fdn {
  constructor(modOn = true) {
    this.base = [29.7, 37.1, 41.1, 43.7, 53.0, 59.9, 67.7, 73.1];
    this.modOn = !!modOn;
    this.lfo = new Float64Array(8); this.mod = new Float64Array(8);
    this.rate = this.base.map((_, i) => (0.11 + i * 0.037) / SR);
    this.idx = new Int32Array(8);
    this.lp = new Float32Array(8);
    this.x = new Float32Array(8);
    this.er = new DrumRoom();
    this.erL = new Float32Array(BLOCK); this.erR = new Float32Array(BLOCK);
    this.dense = false; this.dif = null;
    this.setType('room', 0.35);
  }
  setDense(on) {
    on = !!on;
    if (on === this.dense) return;
    this.dense = on;
    this.dif = on ? this.makeDif() : null;
  }
  makeDif() {
    const sc = (this.t ? this.t.scale : 0.85), mk = (ms) => ({ b: new Float32Array(Math.max(8, Math.round((ms / 1000) * SR * (0.6 + 0.4 * sc)))), i: 0 });
    return { L: [4.77, 7.13, 10.61, 14.93].map(mk), R: [4.77, 7.13, 10.61, 14.93].map(mk) };
  }
  setType(type, amount) {
    const t = REVERBS[type] || REVERBS.room;
    if (this.type !== type) {
      this.type = type;
      this.len = this.base.map((m) => Math.round((m / 1000) * SR * t.scale * 1.25));
      this.lines = this.len.map((l) => new Float32Array(l + 24));
      this.idx.fill(0); this.lp.fill(0);
      this.pre = new Float32Array(Math.max(1, Math.round(t.pre * SR))); this.preR = new Float32Array(this.pre.length); this.pi = 0;
      this.inHpL = bq('hp', t.hp, 0.7); this.inHpR = bq('hp', t.hp, 0.7);
      this.inLpL = bq('lp', t.lp, 0.7); this.inLpR = bq('lp', t.lp, 0.7);
      this.t = t; if (this.dense) this.dif = this.makeDif();
    }
    this.t = t;
    const a = clamp(amount, 0, 1);
    this.setDecay(t.t60[0] + (t.t60[1] - t.t60[0]) * a, t.damp[0] + (t.damp[1] - t.damp[0]) * a);
  }
  setDecay(t60, damp) {
    this.g = this.len.map((l) => Math.pow(0.001, l / (t60 * SR)));
    this.damp = damp;
  }
  read(k, mod) {
    const line = this.lines[k], size = line.length;
    let p = this.idx[k] - this.len[k] - mod;
    if (p < 0) p += size;
    const i = p | 0, f = p - i;
    const j = i + 1 < size ? i + 1 : 0;
    return line[i] * (1 - f) + line[j] * f;
  }
  process(inL, inR, outL, outR, n, wet) {
    const x = this.x, t = this.t;
    const eL = this.erL, eR = this.erR;
    for (let i = 0; i < n; i++) { eL[i] = 0; eR[i] = 0; }
    if (t.er > 0) { this.er.process(eL, eR, n, t.er, inL, inR); }
    const norm = 0.35355339;
    for (let i = 0; i < n; i++) {
      const sl = this.inLpL.run(this.inHpL.run(inL[i])), sr = this.inLpR.run(this.inHpR.run(inR[i]));
      let dl = this.pre[this.pi], dr = this.preR[this.pi];
      this.pre[this.pi] = sl; this.preR[this.pi] = sr; this.pi = (this.pi + 1) % this.pre.length;
      if (this.dif) {
        const DL = this.dif.L, DR = this.dif.R;
        for (let k = 0; k < 4; k++) {
          const a = DL[k], va = a.b[a.i], ya = va - 0.6 * dl; a.b[a.i] = dl + 0.6 * ya; if (++a.i >= a.b.length) a.i = 0; dl = ya;
          const c = DR[k], vc = c.b[c.i], yc = vc - 0.6 * dr; c.b[c.i] = dr + 0.6 * yc; if (++c.i >= c.b.length) c.i = 0; dr = yc;
        }
      }
      for (let k = 0; k < 8; k++) {
        const v = this.read(k, this.mod[k]);
        this.lp[k] = v + this.damp * (this.lp[k] - v);
        x[k] = this.lp[k] * this.g[k];
      }
      for (let h = 1; h < 8; h <<= 1) for (let j = 0; j < 8; j += h << 1) for (let k = j; k < j + h; k++) { const a = x[k], b = x[k + h]; x[k] = a + b; x[k + h] = a - b; }
      for (let k = 0; k < 8; k++) {
        const line = this.lines[k];
        line[this.idx[k]] = x[k] * norm + ((k & 1) ? dr : dl) * ((k & 2) ? -0.5 : 0.5);
        if (++this.idx[k] >= line.length) this.idx[k] = 0;
      }
      const l = (x[0] - x[2] + x[4] - x[6]) * norm, r = (x[1] - x[3] + x[5] - x[7]) * norm;
      outL[i] += (l + eL[i]) * wet; outR[i] += (r + eR[i]) * wet;
    }
    if (this.modOn) {
      for (let k = 0; k < 8; k++) { this.lfo[k] += this.rate[k] * TAU * n; if (this.lfo[k] > TAU) this.lfo[k] -= TAU; this.mod[k] = 6 * Math.sin(this.lfo[k]); }
    }
  }
}

/** Static convolution IR adapter (used by partner.js with +22 ms LEAD_PRE): runs the exact Fdn + DrumRoom on a unit impulse. */
function renderRoomIR(ctx, type, amount, dense) {
  const t = REVERBS[type] || REVERBS.room, a = clamp(amount, 0, 1);
  const t60 = t.t60[0] + (t.t60[1] - t.t60[0]) * a;
  const n = Math.ceil((t60 * 1.15 + t.pre + 0.06) * SR);
  const buf = ctx.createBuffer(2, n, SR), L = buf.getChannelData(0), R = buf.getChannelData(1);
  const fdn = new Fdn(false);
  fdn.setDense(!!dense);
  fdn.setType(type, a);
  const iL = new Float32Array(BLOCK), iR = new Float32Array(BLOCK);
  const oL = new Float32Array(BLOCK), oR = new Float32Array(BLOCK);
  for (let pos = 0; pos < n; pos += BLOCK) {
    const chunk = Math.min(BLOCK, n - pos);
    iL.fill(0); iR.fill(0); oL.fill(0); oR.fill(0);
    if (pos === 0) { iL[0] = 1; iR[0] = 1; }
    fdn.process(iL, iR, oL, oR, chunk, 1);
    L.set(chunk === BLOCK ? oL : oL.subarray(0, chunk), pos);
    R.set(chunk === BLOCK ? oR : oR.subarray(0, chunk), pos);
  }
  const f = Math.round(0.03 * SR);
  for (let i = 0; i < f; i++) { const w = i / f; L[n - 1 - i] *= w; R[n - 1 - i] *= w; }
  return buf;
}
