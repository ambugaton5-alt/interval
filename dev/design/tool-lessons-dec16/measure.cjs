// Checks the recordings themselves: the bar lines, each bar's strongest notes, and C against C♯ in the first chord.
const fs = require('node:fs'), path = require('node:path');
const dir = path.join(__dirname, 'proof'), meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json')));
const N = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const CH = { Am: [9, 0, 4], A: [9, 1, 4], Dm: [2, 5, 9], D: [2, 6, 9], Em: [4, 7, 11], Bm: [11, 2, 6], Gm: [7, 10, 2], G: [7, 11, 2], C: [0, 4, 7], F: [5, 9, 0] };
let fails = 0;
for (const [id, b] of Object.entries(meta.bands)) {
  const raw = fs.readFileSync(path.join(dir, id + '.pcm')), x = new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2), sr = meta.rate, bar = (240 / b.tempo) * sr;
  const power = (from, len, hz) => { const k = 2 * Math.cos((2 * Math.PI * hz) / sr); let a = 0, c = 0; for (let i = 0; i < len; i++) { const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / len), t = w * x[from + i] + k * a - c; c = a; a = t; } return a * a + c * c - k * a * c; };
  // thirds are compared from A3 up: the kick drum rings near a low F in every bar
  const high = (n, pc) => { let v = 0; for (let m = 57; m <= 76; m++) if (m % 12 === pc) v += power(Math.round(bar * (n + 1) + 0.15 * sr), Math.round(bar * 0.8), 440 * 2 ** ((m - 69) / 12)); return v; };
  const chroma = (n) => { const from = Math.round(bar * (n + 1) + 0.15 * sr), len = Math.round(bar * 0.8), v = Array(12).fill(0); for (let m = 40; m <= 76; m++) v[m % 12] += power(from, len, 440 * 2 ** ((m - 69) / 12)); const top = Math.max(...v); return v.map((y) => y / top); };
  // bar line: the loudest rise within 120 ms of where bar 1 should begin
  const env = (i) => { let s = 0; for (let j = 0; j < 160; j++) s += x[i + j] ** 2; return s; };
  let best = 0, at = 0; for (let i = Math.round(bar - 0.12 * sr); i < bar + 0.12 * sr; i += 40) { const r = env(i + 160) - env(i); if (r > best) { best = r; at = i + 160; } }
  console.log(id, `bar 1 lands ${Math.round(((at - bar) / sr) * 1000)} ms from the grid`);
  for (let n = 0; n < 4; n++) {
    const v = chroma(n), tones = CH[b.chords[n]], strong = v.map((y, i) => [y, i]).sort((a, c) => c[0] - a[0]).slice(0, 4), hit = strong.filter(([, i]) => tones.includes(i)).length;
    const third = tones[1], other = /m$/.test(b.chords[n]) ? (third + 1) % 12 : (third + 11) % 12, ratio = high(n, third) / high(n, other), good = hit >= 2 && ratio > 4;
    if (!good) fails++;
    console.log(`  ${good ? 'ok  ' : 'FAIL'} bar ${n + 1} ${b.chords[n]}: strongest ${strong.map(([y, i]) => N[i] + ' ' + y.toFixed(2)).join(', ')} | ${N[third]} is ${ratio.toFixed(0)} times stronger than ${N[other]}`);
  }
}
console.log(fails ? fails + ' FAILED' : 'all passed');
