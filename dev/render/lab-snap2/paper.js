// A square of cotton paper, 40 mm across, made in the background: crossed fibres about .05 mm wide, their bundles, the soft unevenness left by the felt, and a few stray hairs. sheet.wgsl lays it down in patches picked from anywhere in it, so it never repeats.
// Each texel: slope x, slope y, height (1 is its usual spread), stray hair. All sizes down to 8 texels, for any distance.
const n = 2048, mm = 40, ppm = n / mm, m = i => i & n - 1; let seed = 41;
const r = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function fibre(f, s, len, bend) {      // gently curved, with one change of mind along the way
  let x = r() * n, y = r() * n, a = r() * 6.2832, turn = (r() - .5) * bend; const at = len * (.3 + .4 * r());
  for (let t = 0; t < len; t += .9) {
    if (t > at && t - .9 <= at) turn = -turn * (.4 + r()); x += .9 * Math.cos(a); y += .9 * Math.sin(a) * .87; a += turn; const ix = Math.floor(x), iy = Math.floor(y), u = x - ix, w = y - iy, e = s * Math.min(1, t / 8, (len - t) / 8);
    f[m(iy) * n + m(ix)] += e * (1 - u) * (1 - w); f[m(iy) * n + m(ix + 1)] += e * u * (1 - w); f[m(iy + 1) * n + m(ix)] += e * (1 - u) * w; f[m(iy + 1) * n + m(ix + 1)] += e * u * w;
  }
}
function blur(a, k, times = 2) {
  for (let p = 0; p < times; p++) for (const [st, ln] of [[1, n], [n, 1]]) {
    const o = new Float32Array(n * n), d = 1 / (2 * k + 1); for (let l = 0; l < n; l++) { const b = l * ln; let q = 0; for (let i = -k; i <= k; i++) q += a[b + m(i) * st]; for (let i = 0; i < n; i++) { o[b + i * st] = q * d; q += a[b + m(i + k + 1) * st] - a[b + m(i - k) * st]; } } a = o;
  } return a;
}
const spread = a => { let s = 0, v = 0; for (const x of a) s += x; s /= a.length; for (const x of a) v += (x - s) ** 2; return [s, Math.sqrt(v / a.length)]; }, out = new Float32Array(n * n * 4);
function lay(h, slope, height) {      // adds a layer of a given steepness
  let v = 0, c = 0; for (let y = 0; y < n; y += 3) for (let x = 0; x < n; x += 3, c++) v += ((h[y * n + m(x + 1)] - h[y * n + m(x - 1)]) * ppm / 2) ** 2; const k = slope / Math.sqrt(v / c) * ppm / 2, [mid, sd] = spread(h);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; out[i * 4] += (h[y * n + m(x + 1)] - h[y * n + m(x - 1)]) * k; out[i * 4 + 1] += (h[m(y + 1) * n + x] - h[m(y - 1) * n + x]) * k; out[i * 4 + 2] += (h[i] - mid) / sd * height; }
}
const f = new Float32Array(n * n), g = new Float32Array(n * n), hair = new Float32Array(n * n);
for (let i = 0; i < mm * mm * 42; i++) fibre(f, .35 + .65 * r(), (.5 + 2 * r() * r()) * ppm, .03);
for (let i = 0; i < mm * mm * 5; i++) fibre(g, r() < .5 ? 1 : -1, (.4 + r()) * ppm, .05);
for (let i = 0; i < 110; i++) fibre(hair, r() < .7 ? -1 : .7, (1.5 + 3.5 * r()) * ppm, .03);
lay(blur(f, 1, 1), .030, .55); lay(blur(f, 5), .0135, .65); lay(blur(g, 17), .0095, .45); lay(blur(g, 58), .0055, .25);
{ const h = blur(hair, 1, 1); for (let i = 0; i < h.length; i++) out[i * 4 + 3] = h[i] * 2; }
const half = (() => { const b = new Float32Array(1), u = new Uint32Array(b.buffer); return v => { b[0] = v; const x = u[0], s = x >>> 16 & 0x8000, e = (x >>> 23 & 255) - 112; return e <= 0 ? s : e > 30 ? s | 0x7bff : s | e << 10 | x >>> 13 & 1023; }; })();
const levels = []; let a = out, w = n;
while (w >= 8) {
  levels.push(globalThis.Float16Array ? new Uint16Array(new Float16Array(a).buffer) : Uint16Array.from(a, half)); const v = w >> 1, o = new Float32Array(v * v * 4);
  for (let y = 0; y < v; y++) for (let x = 0; x < v; x++) for (let c = 0; c < 4; c++) { const i = (y * 2 * w + x * 2) * 4 + c; o[(y * v + x) * 4 + c] = (a[i] + a[i + 4] + a[i + w * 4] + a[i + w * 4 + 4]) / 4; } a = o; w = v;
}
postMessage({ n, levels }, levels.map(l => l.buffer));
