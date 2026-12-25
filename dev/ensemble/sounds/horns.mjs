// Cut the Bell & Bone trumpet and trombone into single notes by the maker's own maps, then measure how each note's pitch moves.
//   node --max-old-space-size=8000 dev/ensemble/sounds/horns.mjs      writes horns/decoded and vet/horn-moves.json
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './fetch.mjs';
import { read } from './audio.mjs';
import { median, pct } from './measure.mjs';

const HOME = path.join(ROOT, 'horns/unpacked/assets/cache/bell-and-bone'), OUT = path.join(ROOT, 'horns/decoded');
export const map = file => [...fs.readFileSync(file, 'utf8').matchAll(/<sample\s([^>]*?)\/?>/g)].map(m => Object.fromEntries([...m[1].matchAll(/(\w+)="([^"]*)"/g)].map(x => [x[1], x[2]])));
const save = (file, x, sr, from, to) => { const n = to - from, b = Buffer.alloc(44 + n * 3); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 3, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 3, 28); b.writeUInt16LE(3, 32); b.writeUInt16LE(24, 34); b.write('data', 36); b.writeUInt32LE(n * 3, 40); for (let i = 0; i < n; i++) b.writeIntLE(Math.max(-8388608, Math.min(8388607, Math.round((x[from + i] || 0) * 8388608))), 44 + i * 3, 3); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, b); };

// Pitch every 5 ms in cents from the written note, following the line so that an octave slip cannot pass for a fall.
export function line(x, sr, midi) {
  const T = sr / (440 * 2 ** ((midi - 69) / 12)), hop = Math.round(sr * .005), win = Math.round(Math.max(sr * .02, T * 4)), out = []; let top = 0;
  const lv = a => { let s = 0; for (let i = a; i < a + win && i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / win); };
  for (let a = 0; a + win < x.length; a += hop) top = Math.max(top, lv(a));
  const score = (a, lag) => { const k = Math.floor(lag), f = lag - k; let xy = 0, xx = 0, yy = 0; for (let i = a; i < a + win; i++) { const y = (x[i + k] || 0) * (1 - f) + (x[i + k + 1] || 0) * f; xy += x[i] * y; xx += x[i] * x[i]; yy += y * y; } return xy / Math.sqrt(xx * yy || 1); };
  let was = null;
  for (let a = 0; a + win + T * 2.2 < x.length; a += hop) {
    const e = lv(a); if (e < top * .02) { out.push(null); continue; }
    const lo = was == null ? -700 : was - 160, hi = was == null ? 700 : was + 160; let best = -1, c = 0;
    for (let q = lo; q <= hi; q += 5) { const s = score(a, T * 2 ** (-q / 1200)); if (s > best) { best = s; c = q; } }
    if (best < .82) { out.push(null); continue; }
    was = c; out.push(c);
  }
  return out;
}

if (process.argv[1]?.endsWith('horns.mjs')) {
  const report = {};
  for (const horn of ['trumpet', 'trombone']) for (const part of ['articulations', 'sustain']) {
    const a = read(fs.readFileSync(path.join(HOME, `${horn}_${part}.ch1.flac`))), x = a.ch[0], seen = new Map();
    console.log(`${horn} ${part}: ${(a.n / a.sr / 60).toFixed(1)} min, ${a.sr} Hz ${a.bits}-bit, matches its own checksum: ${a.exact}`);
    for (const m of map(path.join(HOME, 'public-source', `${horn}_${part}.xml`))) if (!seen.has(m.FileName)) seen.set(m.FileName, m);
    for (const [name, m] of seen) {
      const at = +m.MonolithOffset, from = at + +(m.SampleStart || 0), to = Math.min(a.n, at + +(m.SampleEnd || m.MonolithLength)), base = path.basename(name, '.wav').replace(/^jazz/, '').toLowerCase();
      save(path.join(OUT, horn, base + '.wav'), x, a.sr, from, to);
      if (part !== 'articulations') continue;
      const kind = /_(staccato|staccatissimo|doubletongue|doit|shakes|rips)/i.exec(base)[1], clip = x.subarray(from, to), c = line(clip, a.sr, +m.Root), good = c.map((v, i) => [i, v]).filter(v => v[1] != null);
      if (good.length < 12) { (report[`${horn} ${kind}`] ||= []).push({ base, lost: true }); continue; }
      const span = good.at(-1)[0] - good[0][0], body = median(good.filter(v => v[0] > good[0][0] + span * .2 && v[0] < good[0][0] + span * .6).map(v => v[1])), end = median(good.slice(-4).map(v => v[1])), start = median(good.slice(0, 4).map(v => v[1])), swing = pct(good.map(v => v[1]), .9) - pct(good.map(v => v[1]), .1);
      (report[`${horn} ${kind}`] ||= []).push({ base, root: +m.Root, map: +(m.Pitch || 0), body, start: start - body, end: end - body, swing, ms: span * 5 });
    }
  }
  for (const [k, l] of Object.entries(report)) { const g = l.filter(x => !x.lost), e = g.map(x => x.end), s = g.map(x => x.start); console.log(`${k.padEnd(24)} ${String(l.length).padStart(4)} notes, ${l.length - g.length} unreadable · end against body: middle ${median(e).toFixed(0)}¢ (10% ${pct(e, .1).toFixed(0)}, 90% ${pct(e, .9).toFixed(0)}) · falls a semitone or more ${g.filter(x => x.end <= -100).length}, rises ${g.filter(x => x.end >= 100).length} · start ${median(s).toFixed(0)}¢ · swing ${median(g.map(x => x.swing)).toFixed(0)}¢ · body off ${median(g.map(x => Math.abs(x.body))).toFixed(0)}¢, after the map ${median(g.map(x => Math.abs(x.body + x.map))).toFixed(0)}¢`); }
  fs.mkdirSync(path.join(ROOT, 'vet'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'vet/horn-moves.json'), JSON.stringify(report));
}
