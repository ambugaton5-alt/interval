// What makes each piece its own: how it was dipped, how it settled in the kiln, how it was set down. A place on the neck always holds the same piece.
const WORDS = 32; export const PIECE = WORDS * 4;      // bytes in one Piece, see trace.wgsl
const K = globalThis.location ? new URLSearchParams(location.search) : new URLSearchParams(), num = (k, d) => K.has(k) ? +K.get(k) : d, VARY = num('vary', 1), RIP = num('rip', 1), SHIFT = num('shift', 1);
function dice(s, f) {      // the same numbers every time for one place
  let a = Math.imul(s * 64 + f + 1, 0x9E3779B1) ^ 0x5bd1e995; const u = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (let i = 0; i < 4; i++) u(); return { u, g: () => Math.max(-1.8, Math.min(1.8, (u() + u() + u() + u() - 2) * 1.732)) };      // g: bell-shaped, middle 0, spread 1, never a freak
}
// Lengths in millimetres. One cause drives most of it: how heavily the piece was dipped. A heavy coat is deeper, pools more above the foot, breaks less over the shoulder and rounds it off.
export function person(s, f, ivory) {
  const { u, g } = dice(s, f), dip = g() * VARY, v = k => g() * k * VARY, half = ivory ? .5 : 1, turn = () => u() * 6.2832, a2 = v(.014), p2 = turn(), a3 = v(.009), p3 = turn(), lean = v(.0045), to = turn(), w2 = (.019 + .006 * g()) * RIP * Math.min(1, VARY), q2 = turn(), w3 = (.014 + .005 * g()) * RIP * Math.min(1, VARY), q3 = turn();
  const value = 1 + v(.016) * half - .008 * dip * half, warm = v(.010) * half;
  return { dip, seed: 1 + s * 2.39 + f * 1.618, shift: [g() * .055 * SHIFT * VARY, g() * .055 * SHIFT * VARY], tilt: [lean * Math.cos(to), lean * Math.sin(to)], turn: v(.012),
    coat: 1 + .10 * dip, pool: 1 + .18 * dip, breaks: 1 - .14 * dip, rx: num('rx', 1.2) * (1 + .03 * dip + v(.035)), rz: num('rz', 1.05) * (1 + .02 * dip + v(.03)), lens: .034 * (1 + v(.12)), size: -v(.018),
    out: [a2 * Math.cos(p2), a2 * Math.sin(p2), a3 * Math.cos(p3), a3 * Math.sin(p3)], wave: [w2 * Math.cos(q2), w2 * Math.sin(q2), w3 * Math.cos(q3), w3 * Math.sin(q3)], tone: [value * (1 + warm), value, value * (1 - 1.4 * warm), 0], at: [u(), u(), turn(), 0] };
}
export function pack(f32, u32, i, p, cell) {
  const o = i * WORDS, m = p.me; f32.set([p.q[0], p.q[1]], o); u32.set([p.shape, p.glaze, cell], o + 2);
  f32.set([m.turn, ...m.tilt, m.size, m.lens, m.rx, m.rz, ...m.out, ...m.wave, m.coat, m.pool, m.breaks, m.seed, ...m.tone, ...m.at], o + 5);
}
// Cloudiness for slip and glaze, one 12 mm square that repeats without a seam. Each piece looks at its own part of it, so it belongs to the piece and never crawls.
// Red: mottle in the slip, .2 to .6 mm. Green: how the glaze ran, 2 to 4 mm. Blue: bits of iron in the body, few and soft. Alpha: a middling cloud.
export function clouds(n = 512, mm = 12) {
  const ppm = n / mm; let seed = 97; const r = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const blur = (a, sd) => { const k = Math.max(1, Math.round((Math.sqrt(4 * sd * sd * ppm * ppm + 1) - 1) / 2)); for (let p = 0; p < 3; p++) for (const [st, ln] of [[1, n], [n, 1]]) { const o = new Float32Array(n * n), m = i => (i % n + n) % n; for (let l = 0; l < n; l++) { let q = 0; for (let i = -k; i <= k; i++) q += a[l * ln + m(i) * st]; for (let i = 0; i < n; i++) { o[l * ln + i * st] = q / (2 * k + 1); q += a[l * ln + m(i + k + 1) * st] - a[l * ln + m(i - k) * st]; } } a = o; } return a; };
  const unit = a => { let s = 0, v = 0; for (const x of a) s += x; s /= a.length; for (const x of a) v += (x - s) ** 2; v = Math.sqrt(v / a.length); return a.map(x => (x - s) / v); }, white = () => Float32Array.from({ length: n * n }, () => r() - .5), band = (lo, hi) => { const w = white(), a = blur(w, lo), b = blur(w, hi); return unit(a.map((x, i) => x - b[i])); };
  const fine = band(.075, .22), mid = band(.20, .60), slow = unit(blur(white(), .75)), iron = new Float32Array(n * n); for (let i = 0; i < mm * mm * 1.1; i++) { const x = r() * n, y = r() * n, R = (.035 + .05 * r() * r()) * ppm, h = .4 + .6 * r(), c = Math.ceil(R * 2.5); for (let v = -c; v <= c; v++) for (let u = -c; u <= c; u++) { const a = Math.floor(x) + u, b = Math.floor(y) + v, d = Math.hypot(a + .5 - x, b + .5 - y) / R, o = ((b % n + n) % n) * n + (a % n + n) % n; iron[o] = Math.max(iron[o], h * Math.exp(-d * d)); } }
  const out = new Uint8Array(n * n * 4), b8 = v => Math.max(0, Math.min(255, Math.round(127.5 + v * 42.5))); for (let i = 0; i < n * n; i++) { out[i * 4] = b8(.6 * fine[i] + .8 * mid[i]); out[i * 4 + 1] = b8(slow[i]); out[i * 4 + 2] = Math.round(255 * Math.min(1, iron[i])); out[i * 4 + 3] = b8(mid[i]); } return { data: out, n };
}
