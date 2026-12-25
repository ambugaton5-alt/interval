// What was knowable about every report the detector made while real people improvised, and whether a note was really played.
// ear-feats.mjs <folder of GuitarSet solos as raw 48 kHz floats or wavs> <annotation folder> <out.json>. GuitarSet: Xi et al., ISMIR 2018, CC BY 4.0. Nothing it writes belongs in a repository.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { ROOT } from './host.mjs'; import { Notice } from '../src/ensemble/hearing.mjs';
const { ListenDSP } = createRequire(import.meta.url)(path.join(ROOT, 'listen-worklet.js')), SR = 48000;

/** Two strings picked together count as one: an ear for one line can only report one. */
export function events(notes) { const o = []; for (const n of notes.slice().sort((a, b) => a.t - b.t)) { const l = o.at(-1); if (l && n.t - l.t < .035) l.ms.push(n.m); else o.push({ t: n.t, ms: [n.m], d: n.d }); } return o; }
/** Raw reports for a recording, at the level a guitar usually arrives. */
export function reports(x) { let e = 0; for (const v of x) e += v * v; const g = .1 / Math.sqrt(e / x.length + 1e-12), y = x.map(v => v * g), d = new ListenDSP(SR, {}), R = []; for (let i = 0; i + 128 <= y.length; i += 128) for (const r of d.pushBlock(y.subarray(i, i + 128))) R.push(r.type === 'frame' ? { type: 'frame', t: r.t, rms: r.rms, midi: r.midi, conf: r.conf, bright: r.bright, silenceSec: r.silenceSec, chroma: r.chroma, poly: r.poly } : r); return R; }
/** One row for each report: `one` as it was at the pick, `two` once the pitch was known. */
export function rows(raw, notes, late = .018) {
  const E = events(notes), N = new Notice(), L = []; let l = null;
  for (const e of raw) { if (e.type === 'frame') N.frame(e); else if (e.type === 'onset') L.push(l = { t: e.t, one: N.pick(e), two: null }); else if (e.type === 'noteOn') { const q = N.pitch(e); if (q.alone) L.push(l = { t: e.t, one: null, two: q, m: e.midi }); else { l.two = q; l.m = e.midi; } } }
  const used = new Set(); for (const n of E) { let b = null; L.forEach((a, i) => { if (used.has(i)) return; const d = Math.abs(a.t - late - n.t); if (d < .06 && (!b || d < b.d)) b = { i, d }; }); if (b) { used.add(b.i); L[b.i].hit = n.ms; } }
  return L.map(a => ({ ok: a.hit ? 1 : 0, one: a.one, two: a.two }));
}
export const wav = f => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
export const jams = f => JSON.parse(fs.readFileSync(f)).annotations.filter(a => a.namespace === 'note_midi').flatMap(a => a.data).map(n => ({ t: n.time, d: n.duration, m: n.value }));

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [, , A, J, out, cache] = process.argv, all = []; for (const f of fs.readdirSync(A).filter(f => /_solo_mix\.wav$/.test(f))) { const c = cache && path.join(cache, f.replace('.wav', '.json')), raw = c && fs.existsSync(c) ? JSON.parse(fs.readFileSync(c)).ev : reports(wav(path.join(A, f))); all.push(...rows(raw, jams(path.join(J, f.replace('_mix.wav', '.jams')))).map(r => ({ who: f.slice(0, 2), ...r }))); }
  fs.writeFileSync(out, JSON.stringify(all)); console.log(all.length, 'reports,', (100 * all.filter(r => r.ok).length / all.length).toFixed(1) + '% of them real');
}
