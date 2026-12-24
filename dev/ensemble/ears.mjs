// Measurements only. None of these numbers is a listening result.
import fs from 'node:fs'; import path from 'node:path'; import { decodeWav } from '../tools/loudness.mjs'; import { loud, spectrum } from './host.mjs';
export function read(file) { const { channels: [L, R], rate } = decodeWav(fs.readFileSync(file)); return { L: Float32Array.from(L), R: Float32Array.from(R || L), rate }; }
export function report(L, R) {
  const w = 24000, e = []; for (let p = 0; p + w < L.length; p += w / 2) { let s = 0; for (let i = 0; i < w; i++) s += .5 * (L[p + i] ** 2 + R[p + i] ** 2); e.push(10 * Math.log10(s / w + 1e-9)); }
  const a = e.filter(x => x > -55).sort((x, y) => x - y), q = p => a[Math.floor((a.length - 1) * p)] ?? -99;
  let jump = 0; for (let i = 4; i < e.length; i++) jump = Math.max(jump, Math.abs(e[i] - e[i - 4]) * (Math.min(e[i], e[i - 4]) > -50 ? 1 : 0));
  let sl = 0, lr = 0, rr = 0, pk = 0; for (let i = 0; i < L.length; i++) { sl += L[i] ** 2; rr += R[i] ** 2; lr += L[i] * R[i]; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); }
  return { ...loud(L, R), crest: +(20 * Math.log10(pk) - 10 * Math.log10((sl + rr) / 2 / L.length)).toFixed(1), range: +(q(.95) - q(.1)).toFixed(1), jump: +jump.toFixed(1), corr: +(lr / Math.sqrt(sl * rr + 1e-12)).toFixed(2), spec: Object.values(spectrum(L, R)) };
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.join(import.meta.dirname, 'ears.mjs')) {
  console.log('file · LUFS peak mono crest range(10-95) jump corr · dB share per band 20 60 120 250 500 1k 2k 4k 8k-16k');
  for (const f of process.argv.slice(2)) { const { L, R } = read(f), r = report(L, R); console.log(path.basename(f).padEnd(22), r.lufs, r.peak, r.mono, r.crest, r.range, r.jump, r.corr, JSON.stringify(r.spec)); }
}
