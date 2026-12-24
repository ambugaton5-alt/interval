// S-M dynamics check: loudness of each section of a render, and the jump at each section change.
// Limits (sound-research/dynamics.md): chart songs span about 4–6 LU in all, verse to chorus about 2–4 LU.
// Here a change of more than 3 LU is flagged, more than 6 LU fails, and the whole song should span 8 LU or less.
// A first or last section that is meant to fade in or out (fade: true in the section) is not counted.
//   node dev/project/library/jumps.mjs four-chords-g [more ids] [--tag old]
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeWav, measure } from '../../tools/loudness.mjs';
import { readLibrary, arrangeTrack } from './lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), tag = args.includes('--tag') ? args[args.indexOf('--tag') + 1] : null;
const ids = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--tag');
const lib = readLibrary().tracks;
for (const id of ids) {
  const f = path.join(here, 'out', id + (tag ? '-' + tag : '') + '.wav');
  if (!existsSync(f)) { console.log('skip', id); continue; }
  const t = lib.find((x) => x.id === 'v2:' + id);
  const { L } = await arrangeTrack(t);
  const d = decodeWav(readFileSync(f));
  let bar = 0; const rows = [];
  for (const s of t.sections) {
    const a = Math.round(bar * L.barSec * d.rate), b = Math.round((bar + s.bars) * L.barSec * d.rate);
    const m = measure(d.channels.map((c) => c.slice(a, b)), d.rate);
    rows.push({ name: s.name, e: s.energy, lufs: m.integratedLUFS });
    bar += s.bars;
  }
  const jumps = rows.slice(1).map((r, i) => r.lufs - rows[i].lufs);
  const span = Math.max(...rows.map((r) => r.lufs)) - Math.min(...rows.map((r) => r.lufs));
  const over = jumps.filter((x) => Math.abs(x) > 3).length, fail = jumps.filter((x) => Math.abs(x) > 6).length;
  console.log(`${fail || span > 8 ? 'FAIL' : over ? 'flag' : 'ok  '} ${id}: span ${span.toFixed(1)} LU, ${over} changes over 3 LU, ${fail} over 6 LU`);
  const big = jumps.map((j, i) => ({ j, at: rows[i].name + ' → ' + rows[i + 1].name })).filter((x) => Math.abs(x.j) >= 6);
  console.log(`${id}: sections ${rows.map((r) => `${r.name} e${r.e} ${r.lufs.toFixed(1)}`).join(' | ')}`);
  console.log(`   range ${(Math.max(...rows.map((r) => r.lufs)) - Math.min(...rows.map((r) => r.lufs))).toFixed(1)} LU · biggest jump ${Math.max(...jumps.map(Math.abs)).toFixed(1)} LU · jumps of 6 LU or more: ${big.map((x) => `${x.at} ${x.j > 0 ? '+' : ''}${x.j.toFixed(1)}`).join('; ') || 'none'}`);
}
