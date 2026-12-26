// The mixing desk, on the audio clock. Each player arrives already played, a moment early. Here they get their fader, the shared room and the master.
import { Early, Room, Master, BLOCK } from '../../src/ensemble/dsp/fx.mjs';
const db = x => 10 ** (x / 20), F = () => new Float32Array(BLOCK);
/** How loud it is, counted the way broadcasters count it (ITU-R BS.1770), so every style can sit at the level of a finished track. */
const K1 = [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, .73248077421585], K2 = [1, -2, 1, -1.99004745483398, .99007225036621], mean = L => L.reduce((a, b) => a + b, 0) / (L.length || 1), LU = e => -.691 + 10 * Math.log10(e + 1e-12);
class Loud {
  constructor(skip = 3) { this.z = new Float64Array(8); this.b = []; this.s = 0; this.n = 0; this.skip = skip * sampleRate; }
  run(L, R) { if ((this.skip -= BLOCK) > 0) return; const z = this.z; for (let c = 0; c < 2; c++) { const x = c ? R : L, o = c * 4; for (let i = 0; i < BLOCK; i++) { const u = x[i], v = K1[0] * u + z[o]; z[o] = K1[1] * u - K1[3] * v + z[o + 1]; z[o + 1] = K1[2] * u - K1[4] * v; const w = v + z[o + 2]; z[o + 2] = K2[1] * v - K2[3] * w + z[o + 3]; z[o + 3] = v - K2[4] * w; this.s += w * w; } } this.n += BLOCK; if (this.n >= .4 * sampleRate) { this.b.push(this.s / this.n); this.s = this.n = 0; } }
  get seconds() { return this.b.length * .4; }
  get lufs() { const a = this.b.filter(e => LU(e) > -70), gate = LU(mean(a)) - 10; return LU(mean(a.filter(e => LU(e) > gate))); }
}
class Desk extends AudioWorkletProcessor {
  constructor() {
    super(); Object.assign(this, { run: -1, f: 0, q: new Map(), on: false, chunk: 2048, names: [], desks: new Map(), face: {}, late: 0, n: 0, peak: 0, need: .22, end: 1, lost: 0 }); this.L = F(); this.R = F();
    this.port.onmessage = e => { const m = e.data; if (m instanceof ArrayBuffer) this.take(m); else this.hear(m); };
  }
  hear(m) {
    if (m.k === 'wire') { m.port.onmessage = e => e.data instanceof ArrayBuffer ? this.take(e.data) : this.hear(e.data); this.wire = m.port; }
    else if (m.k === 'room') this.ir = m.ir; else if (m.k === 'hello') { this.chunk = m.chunk; this.names = m.names; }
    else if (m.k === 'desk') this.desks.set(m.id, { ch: m.ch, wet: db(m.wet), early: new Early(), room: this.ir ? new Room(this.ir, {}) : null, master: new Master(m.master || {}), s: [F(), F()], e: [F(), F()], r: [F(), F()], idle: 0, make: db(m.make || 0), loud: new Loud(), after: m.known ? 40 : 10 }), this.desks.get(m.id).master.gain *= db(m.make || 0), this.desks.get(m.id).flat = m.master?.gain ?? 1;
    else if (m.k === 'make') { const D = this.desks.get(m.id); if (D) { D.make = db(m.db); D.loud = new Loud(6); D.after = 40; } } // eased in below
    else if (m.k === 'run') { this.run = m.run; this.f = m.f; this.q.clear(); this.on = true; this.hold = true; this.end = 1; }
    else if (m.k === 'hush') { this.on = false; this.q.clear(); this.end = 0; }
    else if (m.k === 'mute') { const c = this.fader(m.ch); c.want = m.on ? 0 : 1; } else if (m.k === 'gain') { const c = this.fader(m.ch); c.lift = db(m.db); c.lean = Math.max(-1, Math.min(1, m.pan || 0)); }
  }
  fader(n) { return this.face[n] ||= { g: 1, want: 1, lift: 1, lean: 0, at: 0 }; }
  take(buf) { const u = new Uint32Array(buf, 0, 4), run = u[0]; if (run !== this.run) return; const f = u[1] * 0x80000000 + u[2], n = u[3], h = new Uint32Array(buf, 16, n * 2), x = new Float32Array(buf, 16 + n * 8), P = []; let at = 0; for (let i = 0; i < n; i++) { const wide = h[2 * i + 1] >> 8; P.push({ desk: h[2 * i], name: this.names[h[2 * i + 1] & 255], wide, x: x.subarray(at, at += wide * this.chunk) }); } if (f + this.chunk <= this.f) return; this.q.set(f, P); }
  process(_, outputs) {
    const [L, R] = outputs[0], here = Math.floor(this.f / this.chunk) * this.chunk, base = this.q.size ? this.start(here) : null; L.fill(0); R?.fill(0);
    if (this.on && this.hold && base && this.q.size * this.chunk / sampleRate >= this.need) this.hold = false;
    if (this.on && !base && this.q.size) { const next = Math.min(...this.q.keys()); if (next > this.f && (this.lost += BLOCK) > .3 * sampleRate) { this.f = next; this.lost = 0; this.late++; } } else this.lost = 0; // a stretch that never came is passed over, so the band can't be stopped by one
    const P = this.on && !this.hold ? base : null; if (this.on && !this.hold && !P) { this.late++; this.hold = true; } // a gap: wait until there is enough again rather than stutter
    const level = Object.values(this.face).every(s => s.want === 1 && s.lift === 1), last = this.newest();
    for (const [id, D] of this.desks) {
      for (const b of [D.s, D.e, D.r]) { b[0].fill(0); b[1].fill(0); } let used = false;
      if (P) for (const c of P.list) {
        if (c.desk !== id) continue; used = true; const o = D.ch[c.name] || { er: .3, room: .4 }, s = this.fader(c.name), N = this.chunk, p = P.at, l = c.x, k = 1 - Math.exp(-1 / (.012 * sampleRate)); let g = s.g; const t = s.want * s.lift, was = s.at; s.at += (s.lean - s.at) * .12; const wl = Math.cos((was + 1) * Math.PI / 4) * Math.SQRT2, wr = Math.sin((was + 1) * Math.PI / 4) * Math.SQRT2;
        for (let i = 0; i < BLOCK; i++) { g += (t - g) * k; const a = l[p + i] * g * wl, b = l[N + p + i] * g * wr; D.s[0][i] += a; D.s[1][i] += b; D.e[0][i] += a * o.er; D.e[1][i] += b * o.er; if (c.wide > 2) { D.r[0][i] += l[2 * N + p + i] * g; D.r[1][i] += l[3 * N + p + i] * g; } else { D.r[0][i] += a * o.room; D.r[1][i] += b * o.room; } } s.next = g;
      }
      D.idle = used ? 0 : D.idle + 1; if (D.idle > sampleRate * 3 / BLOCK) { if (this.desks.size > 1 && id !== last) this.desks.delete(id); continue; }
      D.early.run(D.e[0], D.e[1], D.s[0], D.s[1]); D.room?.run(D.r[0], D.r[1], D.s[0], D.s[1], D.wet); D.master.gain += (D.flat * D.make - D.master.gain) * Math.min(1, BLOCK / (2.5 * sampleRate)); D.master.run(D.s[0], D.s[1]); if (D.loud && used && level && id === last) { D.loud.run(D.s[0], D.s[1]); if (D.loud.seconds >= D.after) { const { lufs, seconds } = D.loud; D.loud = null; this.wire?.postMessage({ k: 'level', id, lufs, seconds }); } } for (let i = 0; i < BLOCK; i++) { L[i] += D.s[0][i]; if (R) R[i] += D.s[1][i]; }
    }
    for (const s of Object.values(this.face)) if (s.next != null) { s.g = s.next; s.next = null; }
    for (let i = 0; i < BLOCK; i += 4) { const a = Math.abs(L[i]); if (a > this.peak) this.peak = a; }
    if (P) { this.f += BLOCK; if (this.f >= P.f + this.chunk) this.q.delete(P.f); }
    if (++this.n % 12 === 0) this.wire?.postMessage({ k: 'ears', run: this.run, f: this.f, late: this.late }); if (this.n % 48 === 0) { this.port.postMessage({ k: 'meter', at: currentFrame, frame: this.f, late: this.late, peak: this.peak, ahead: [...this.q.keys()].filter(f => f + this.chunk > this.f).length * this.chunk / sampleRate }); this.peak = 0; } return true;
  }
  newest() { return Math.max(...this.desks.keys()); }
  /** The stretch we are in. Stretches start where the song was started, not at round numbers. */
  start() { for (const [f, list] of this.q) if (this.f >= f && this.f < f + this.chunk) return { f, list, at: this.f - f }; return null; }
}
registerProcessor('interval-desk', Desk);
