// What can be known about a recording without ears. Nothing here says that it sounds good.
export const db = x => 20 * Math.log10(Math.max(1e-9, x));
export const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2 : NaN; };
export const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN; };

export function look(a) {
  const { ch, n, sr } = a, m = new Float32Array(n);
  for (const c of ch) for (let i = 0; i < n; i++) m[i] += c[i] / ch.length;
  let peak = 0, at = 0, dc = 0;
  for (const c of ch) for (let i = 0; i < n; i++) { const x = Math.abs(c[i]); if (x > peak) { peak = x; at = i; } dc += c[i] / n / ch.length; }
  // Clipping: three or more samples in a row stuck at the same extreme.
  let flat = 0;
  for (const c of ch) for (let i = 2; i < n; i++) if (Math.abs(c[i]) > .98 * peak && peak > .5 && c[i] === c[i - 1] && c[i] === c[i - 2]) flat++;
  let or = 0; const full = 2 ** (Math.min(a.bits, 24) - 1);
  if (a.kind !== 'WAV float') for (const c of ch) for (let i = 0; i < n; i += 1) or |= Math.round(c[i] * full);
  const low = or ? 31 - Math.clz32(or & -or) : 0;
  let on = 0; { const w = Math.max(1, Math.round(sr * .001)); let top = 0; const env = []; for (let i = 0; i < Math.min(n, sr * 1.5); i += w) { let e = 0; for (let j = i; j < Math.min(n, i + w); j++) e = Math.max(e, Math.abs(m[j])); env.push(e); top = Math.max(top, e); } on = Math.max(0, env.findIndex(e => e > top * .1)) * w; }
  const rms = (from, to) => { let s = 0; from = Math.max(0, from | 0); to = Math.min(n, to | 0); if (to <= from) return 0; for (let i = from; i < to; i++) s += m[i] * m[i]; return Math.sqrt(s / (to - from)); };
  const early = rms(on, on + sr * .1), w = Math.round(sr * .05); let quiet = Infinity;
  for (let i = 0; i + w <= n; i += w >> 1) quiet = Math.min(quiet, rms(i, i + w));
  let ll = 0, rr = 0, lr = 0; if (ch.length > 1) for (let i = on; i < Math.min(n, on + sr); i++) { ll += ch[0][i] ** 2; rr += ch[1][i] ** 2; lr += ch[0][i] * ch[1][i]; }
  return { mono: m, sec: n / sr, sr, bits: a.bits, real: a.kind === 'WAV float' ? 32 : Math.min(a.bits, 24) - low, chans: ch.length, exact: a.exact, cut: !!a.cut, peak: db(peak), on, onMs: 1000 * on / sr, peakMs: 1000 * (at - on) / sr, early: db(early), under: db(early) - db(quiet === Infinity ? early : quiet), dc: db(Math.abs(dc)) - db(peak), flat, tail: db(rms(n - sr * .01, n)) - db(peak),
    side: ch.length > 1 ? lr / Math.sqrt(ll * rr || 1) : 1, lean: ch.length > 1 ? 10 * Math.log10((ll || 1e-12) / (rr || 1e-12)) : 0 };
}

// Cents away from the pitch the instrument claims. `sure` is how periodic the note is, 0 to 1.
export function tuned(m, sr, on, midi, from = .12) {
  const f = 440 * 2 ** ((midi - 69) / 12), T = sr / f, win = Math.max(Math.round(.06 * sr), Math.round(5 * T)), a = Math.round(on + from * sr);
  if (a + win + T * 2 > m.length) return null;
  const score = lag => { const i0 = Math.floor(lag), fr = lag - i0; let xy = 0, xx = 0, yy = 0; for (let i = a; i < a + win && i + i0 + 1 < m.length; i++) { const y = m[i + i0] * (1 - fr) + m[i + i0 + 1] * fr; xy += m[i] * y; xx += m[i] * m[i]; yy += y * y; } return xy / Math.sqrt(xx * yy || 1); };
  let T1 = T, sure = 0;
  for (let k = 1, wide = 90; ; k *= 2) {
    if (a + win + k * T * 1.06 + 2 > m.length || k * T > .12 * sr && k > 1) break;
    let best = -2, bl = T1 * k; const step = Math.max(.04, k * T * (2 ** (2 / 1200) - 1));
    for (let L = T1 * k * 2 ** (-wide / 1200); L <= T1 * k * 2 ** (wide / 1200); L += step) { const s = score(L); if (s > best) { best = s; bl = L; } }
    if (k === 1) sure = best; else if (best < .5) break;
    T1 = bl / k; wide = Math.max(6, wide / 2.2);
  }
  return { cents: 1200 * Math.log2(T / T1), sure };
}

// How alike two takes are after lining them up and matching level: 1 is the same recording.
export function alike(a, b, sr) {
  const n = Math.min(Math.round(sr * .12), a.mono.length - a.on - 200, b.mono.length - b.on - 200); if (n < sr * .02) return NaN;
  let best = -1;
  for (let d = -96; d <= 96; d++) { let xy = 0, xx = 0, yy = 0; for (let i = 0; i < n; i++) { const x = a.mono[a.on + i] || 0, y = b.mono[b.on + i + d] || 0; xy += x * y; xx += x * x; yy += y * y; } best = Math.max(best, xy / Math.sqrt(xx * yy || 1)); }
  return best;
}

export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let s = 2; s <= n; s <<= 1) { const h = s >> 1, w = -2 * Math.PI / s; for (let k = 0; k < h; k++) { const c = Math.cos(w * k), d = Math.sin(w * k); for (let i = k; i < n; i += s) { const j = i + h, x = re[j] * c - im[j] * d, y = re[j] * d + im[j] * c; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } } }
}

// Power in 500 Hz bands over the first 0.35 s, the balance point, and any sudden cliff that would betray a lossy source.
export function colour(m, sr, on) {
  const N = 4096, bands = new Float64Array(Math.floor(sr / 2 / 500)); let c = 0, t = 0;
  for (let a = on; a < on + sr * .35 && a + N <= m.length; a += N / 2) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = m[a + i] * (.5 - .5 * Math.cos(2 * Math.PI * i / N)); fft(re, im); for (let i = 1; i < N / 2; i++) { const p = re[i] ** 2 + im[i] ** 2, f = i * sr / N; bands[Math.min(bands.length - 1, f / 500 | 0)] += p; c += f * p; t += p; } }
  if (!t) return null;
  const d = [...bands].map(x => 10 * Math.log10(x / t + 1e-16)); let cliff = null;
  for (let i = 20; i + 2 < d.length && i * 500 < 20500; i++) { const drop = d[i - 1] - d[i + 1]; if (drop > 24 && (!cliff || drop > cliff.drop)) cliff = { hz: i * 500, drop }; }
  return { mid: c / t, cliff, air: 10 * Math.log10([...bands].slice(20).reduce((a, x) => a + x, 0) / t + 1e-16) };
}
