// Put both sides in the same room at the same loudness, choose takes by rule rather than by taste, and write down what was measured.
//   node dev/ensemble/sounds/violet/mix.mjs
import fs from 'node:fs';
import { read } from '../audio.mjs';
import { fft, median, pct, db } from '../measure.mjs';
import { room, match, loud, spectrum, wav } from '../../host.mjs';
import { judge, track, sum, SR } from './notes.mjs';
const W = 'G:/interval-violet/work/', OUT = 'G:/interval-violet/listen/', TAKES = 12;
const f32 = f => { const b = fs.readFileSync(f); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
function convolve(x, h) { const n = x.length + h.length; let N = 1; while (N < n) N *= 2; const a = new Float64Array(N), b = new Float64Array(N); a.set(x); b.set(h); fft(a, b); const re = new Float64Array(N), im = new Float64Array(N);
  for (let k = 0; k < N; k++) { const j = (N - k) % N, ar = (a[k] + a[j]) / 2, ai = (b[k] - b[j]) / 2, br = (b[k] + b[j]) / 2, bi = (a[j] - a[k]) / 2; re[k] = ar * br - ai * bi; im[k] = -(ar * bi + ai * br); } fft(re, im); const y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = re[i] / N; return y; }
const ir = room('room'), rms = a => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length);
function inRoom([L, R], wet = -9) { const add = (p, q) => p.map((x, i) => x + q[i]), wl = add(convolve(L, ir[0]), convolve(R, ir[2])), wr = add(convolve(L, ir[1]), convolve(R, ir[3])), g = 10 ** (wet / 20) * Math.hypot(rms(L), rms(R)) / Math.hypot(rms(wl), rms(wr)), n = L.length; return [L.map((x, i) => x + g * wl[i]), R.map((x, i) => x + g * wr[i])].map(a => a.subarray(0, n)); }

// The model sometimes adds sound nobody wrote, before the first note or after the last has died away. Measure it, then silence it.
function hush(m, N) {
  const a = Math.round((0.4 + N[0].t - .06) * SR), last = N.at(-1), z = Math.round((0.4 + last.t + last.d + .7) * SR), lv = (i, j) => { let top = 0; for (let k = i; k + 960 <= j; k += 960) { let e = 0; for (let q = k; q < k + 960; q++) e += m[q] ** 2; top = Math.max(top, e / 960); } return 10 * Math.log10(top + 1e-12); };
  const body = lv(a, z), g = [lv(0, a) - body, lv(z, m.length) - body];
  for (let i = 0; i < a; i++) m[i] = 0; for (let i = 0; i < 480; i++) m[a + i] *= i / 480; for (let i = z; i < m.length; i++) m[i] *= Math.max(0, 1 - (i - z) / 9600);
  return g;
}
const report = {}; fs.mkdirSync(OUT, { recursive: true });
for (const piece of ['line', 'chords']) {
  const S = JSON.parse(fs.readFileSync(W + piece + '.json')), n = Math.ceil((S.lead + S.seconds + 1.5) * SR), notesOf = (V, p) => V.filter(x => x.t >= p[0] - .01 && x.t < p[1] - .01).map(x => ({ ...x, t: x.t - p[0] }));
  // every take of every phrase, judged by its notes
  const T = S.voices.map((V, v) => S.phrases.map((p, i) => Array.from({ length: TAKES }, (_, t) => { const m = f32(`${W}takes/a/${piece}-v${v}-p${i}-t${t}.f32`), N = notesOf(V, p), ghost = hush(m, N), r = judge(m, N, S.lead).notes, late = r.filter(x => !(x.again && x.how !== 'x') && x.there != null).map(x => Math.abs(x.there)); return { t, m, ghost, clean: r.every(x => x.right), late: Math.max(...late), r }; })));
  const lay = (dst, m, at, gl, gr) => { for (let i = 0; i < m.length; i++) { const k = i + at; if (k < 0 || k >= n) continue; const e = Math.min(1, i / 480, (m.length - i) / 4800); dst[0][k] += m[i] * gl * e; dst[1][k] += m[i] * gr * e; } };
  const seat = (k, of) => { const x = of > 1 ? (k / (of - 1) * 2 - 1) * .9 : 0; return [Math.sqrt(.5 * (1 - x)), Math.sqrt(.5 * (1 + x))]; };
  const sides = { today: null, one: [new Float32Array(n), new Float32Array(n)], section: [new Float32Array(n), new Float32Array(n)] }, used = { one: [], section: [] };
  { const a = read(fs.readFileSync(`${W}today/${piece}-dry.wav`)); sides.today = [0, 1].map(c => { const y = new Float32Array(n); y.set(a.ch[c].subarray(0, Math.min(n, a.n))); return y; }); }
  const players = piece === 'line' ? 8 : 4;
  S.voices.forEach((V, v) => S.phrases.forEach((p, i) => {
    const at = Math.round(p[0] * SR), good = T[v][i].filter(x => x.clean), best = [...good].sort((a, b) => a.late - b.late)[0];
    lay(sides.one, best.m, at, ...(piece === 'line' ? [.7071, .7071] : seat(v, 3))); used.one.push(best.t);
    const sect = good.slice(0, players); if (sect.length < players) throw Error('too few clean takes');
    sect.forEach((x, k) => { const [l, r] = seat(piece === 'line' ? k : k * 3 + v, piece === 'line' ? 8 : 12); lay(sides.section, x.m, at + [0, 7, 3, 11, 5, 9, 2, 6][k] * 48, l, r); }); used.section.push(sect.map(x => x.t));
  }));
  const gh = T.flat(2).map(x => x.ghost), R = report[piece] = { ghostsBefore: gh.filter(g => g[0] > -40).length, ghostsAfter: gh.filter(g => g[1] > -40).length, of: gh.length, loudestBefore: +Math.max(...gh.map(g => g[0])).toFixed(1), loudestAfter: +Math.max(...gh.map(g => g[1])).toFixed(1), takesClean: T.flat(2).filter(x => x.clean).length + '/' + T.flat(2).length, used };
  for (const [k, dry] of Object.entries(sides)) {
    if (piece === 'chords' && k === 'one') { continue; }
    const m = match(...inRoom(dry)), mono = dry[0].map((x, i) => (x + dry[1][i]) / 2); wav(`${OUT}${piece}-${k}.wav`, m.L, m.R);
    const q = { lufs: m.lufs, peak: m.peak, mono: m.mono, heldBack: m.held, colour: spectrum(m.L, m.R) };
    if (piece === 'line') { const r = judge(mono, S.voices[0], S.lead); q.notes = sum(r.notes);
      const sw = S.voices[0].find(x => x.d > 2), lv = f => { const c = r.track.at(sw.t + S.lead + sw.d * f), a = []; for (let j = -8; j < 8; j++) a.push(r.track.level[c + j]); return db(median(a)); }; q.swell = { start: +lv(.12).toFixed(1), ...Object.fromEntries([.3, .5, .6, .7, .8, .9].map(f => [f, +lv(f).toFixed(1)])) }; }
    R[k] = q;
  }
}
fs.writeFileSync(W + 'report.json', JSON.stringify(report, null, 1)); console.log(JSON.stringify(report, null, 1));
