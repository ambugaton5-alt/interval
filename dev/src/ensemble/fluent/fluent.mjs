// A player who learned to speak from 611 real solos: 203,690 notes by horn players and guitarists (Weimar Jazz Database, ODbL; GuitarSet, CC BY 4.0).
// It has no licks to quote. After every note it knows how likely each next moment, length, pitch and touch is, given the chord, the scale, where we are in the bar and all it has played so far.
// What to say, and when to stop, is decided by story.mjs. Trained by dev/ensemble/brain/train.py.
export const GRID = [0, 3, 4, 6, 8, 9, 12, 15, 16, 18, 20, 21], KINDS = ['swing', 'latin', 'funk', 'rock', 'folk'], LONG = [.17, .26, .37, .55, .8, 1.2, 1.8, 2.6, 4], NS = 96, NI = 29, ND = 10, NL = 5;
const GI = new Int8Array(24).fill(-1); GRID.forEach((g, i) => GI[g] = i); const mod = (a, n = 12) => ((a % n) + n) % n;
const NX = 12 + 4 + 4 + NI + NS + ND + NL + 1 + 12 + 13 + 12 + 1 + 5 + 1 + 1 + 4, NP = 12 + 4 + 13 + 12 + 13 + 12 + 12;
export const place = q => GI[mod(q, 24)], lengthOf = d => { let i = 0; while (i < 9 && d > LONG[i]) i++; return i; };
export class Fluent {
  constructor(buf) {
    const b = buf instanceof ArrayBuffer ? buf : buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), n = new Uint32Array(b, 0, 1)[0], head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let at = 4 + n; this.w = {};
    for (const t of head) { const [r, c] = t.shape; if (!t.q) { this.w[t.k] = new Float32Array(b, at, r); at += r * 4; continue; } const s = new Float32Array(b, at, c), q = new Int8Array(b, at + c * 4, r * c), a = new Float32Array(r * c); for (let i = 0; i < r * c; i++) a[i] = q[i] * s[i % c]; this.w[t.k] = a; at += c * 4 + r * c; at += (4 - at % 4) % 4; }
    this.H = this.w.gh1.length / 3; this.E = this.w.in1.length; this.x = new Float32Array(NX); this.e = new Float32Array(this.E); this.p = new Float32Array(NP);
  }
  start() { return new Float32Array(this.H); }
  /** y = x·W + b, skipping zeros. from: where in the input this piece begins. */
  mul(k, x, o, from = 0, fresh = true) { const W = this.w[k + '0'], b = this.w[k + '1'], c = b.length; if (fresh) o.set(b); for (let i = 0; i < x.length; i++) { const v = x[i]; if (v === 0) continue; const s = (from + i) * c; for (let j = 0; j < c; j++) o[j] += v * W[s + j]; } return o; }
  /** Take in the note just played. c: { root, tones } at its onset. how: { kind, guitar, bpm, dens, reg } are what the planner wants next. */
  hear(h, n, c, scale, how) {
    const x = this.x.fill(0), rel = v => { for (let i = 0; i < 12; i++) x[k + i] = v[mod(n.m + i)]; k += 12; }; let k = 0; const one = (j, w) => { if (j != null && j >= 0) x[k + j] = 1; k += w; };
    one(place(n.q), 12); one(mod(Math.floor(n.q / 24), 4), 4); one(mod(Math.floor(n.q / 96), 4), 4); one(n.iv == null ? null : n.iv + 14, NI); one(n.slot, NS); one(n.len, ND); one(n.a == null ? null : Math.min(4, Math.floor(n.a * 5)), NL); x[k++] = n.first ? 1 : 0;
    rel(c.tones); one(c.root < 0 ? 12 : mod(c.root - n.m), 13); rel(scale); x[k++] = (n.m - 64) / 12; one(KINDS.indexOf(how.kind), 5); x[k++] = how.guitar === false ? 0 : 1; x[k++] = Math.log2(how.bpm / 120); if (how.dens != null) { x[k] = how.dens / 3; x[k + 1] = 1; } if (how.reg != null) { x[k + 2] = Math.max(-1.2, Math.min(1.2, (how.reg - n.m) / 12)); x[k + 3] = 1; } this.tail = [x[k], x[k + 1], x[k + 2], x[k + 3], x[k - 1]];
    const e = this.mul('in', x, this.e); for (let i = 0; i < this.E; i++) if (e[i] < 0) e[i] = 0; const H = this.H, z = this.mul('gx', e, new Float32Array(3 * H)), zh = this.mul('gh', h, new Float32Array(3 * H)), rh = new Float32Array(H), u = new Float32Array(H); for (let i = 0; i < H; i++) { rh[i] = h[i] / (1 + Math.exp(-z[i] - zh[i])); u[i] = 1 / (1 + Math.exp(-z[H + i] - zh[H + i] - 1)); }
    const W = this.w.gh0, B = this.w.gh1, o = new Float32Array(H); for (let j = 0; j < H; j++) o[j] = z[2 * H + j] + B[2 * H + j]; for (let i = 0; i < H; i++) { const v = rh[i]; if (!v) continue; const s = i * 3 * H + 2 * H; for (let j = 0; j < H; j++) o[j] += v * W[s + j]; } for (let j = 0; j < H; j++) o[j] = u[j] * h[j] + (1 - u[j]) * Math.tanh(o[j]); return o;
  }
  two(a, b, parts) { const h = new Float32Array(this.w[a + '1'].length); h.set(this.w[a + '1']); let from = 0; for (const p of parts) { if (typeof p[0] === 'number' && p.length === 2 && !p.BYTES_PER_ELEMENT) { const W = this.w[a + '0'], c = h.length, s = (from + p[0]) * c; for (let j = 0; j < c; j++) h[j] += W[s + j]; from += p[1]; } else { this.mul(a, p, h, from, false); from += p.length; } } for (let i = 0; i < h.length; i++) if (h[i] < 0) h[i] = 0; return this.mul(b, h, new Float32Array(this.w[b + '1'].length)); }
  /** When does the next note come? One number for each of 96 moments: eight beats of twelve places. */
  when(h) { return this.two('s1', 's2', [h, Float32Array.from(this.tail)]); }
  length(h, slot, q) { return this.two('d1', 'd2', [h, [slot, NS], [place(q), 12]]); }
  /** What is known about the place the next note lands on. */
  land(m, q0, q, c, after, scale) { const p = new Float32Array(NP); let k = 0; p[place(q)] = 1; k = 12; p[k + mod(Math.floor(q / 24), 4)] = 1; k += 4; p[k + Math.min(12, Math.floor((q - q0) / 6))] = 1; k += 13; for (let i = 0; i < 12; i++) p[k + i] = c.tones[mod(m + i)]; k += 12; p[k + (c.root < 0 ? 12 : mod(c.root - m))] = 1; k += 13; for (let i = 0; i < 12; i++) p[k + i] = after.tones[mod(m + i)]; k += 12; for (let i = 0; i < 12; i++) p[k + i] = scale[mod(m + i)]; return p; }
  move(h, p, len) { return this.two('p1', 'p2', [h, p, [len, ND]]); }
  touch(h, p, iv) { return this.two('l1', 'l2', [h, p, [iv + 14, NI]]); }
}
export const soft = (l, t = 1) => { let m = -1e9; for (const v of l) if (v > m) m = v; let s = 0; const o = new Float32Array(l.length); for (let i = 0; i < l.length; i++) s += o[i] = Math.exp((l[i] - m) / t); for (let i = 0; i < o.length; i++) o[i] /= s; return o; };
