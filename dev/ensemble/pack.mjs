// Prepare the app's recordings once, so a page can start playing at once.
//   node dev/ensemble/pack.mjs           writes dev/ensemble/out/packs (ignored by git)
import fs from 'node:fs'; import path from 'node:path'; import { bank } from './host.mjs'; import { BANKS } from '../src/ensemble/dsp/bank.mjs';
const OUT = path.join(import.meta.dirname, 'out/packs'); fs.mkdirSync(OUT, { recursive: true }); let total = 0;
for (const k of process.argv[2] ? [process.argv[2]] : Object.keys(BANKS)) {
  if (BANKS[k].made) continue; const b = bank(k), f = path.join(OUT, k.replace(':', '-')), n = b.L.byteLength, buf = Buffer.alloc(n * (b.R ? 2 : 1)); Buffer.from(b.L.buffer, b.L.byteOffset, n).copy(buf); if (b.R) Buffer.from(b.R.buffer, b.R.byteOffset, n).copy(buf, n);
  fs.writeFileSync(f + '.bin', buf); fs.writeFileSync(f + '.json', JSON.stringify({ name: b.name, stereo: !!b.R, length: b.L.length, zones: b.zones, license: b.license, attribution: b.attribution })); total += buf.length; console.log(k.padEnd(16), b.zones.length, 'zones', (buf.length / 1e6).toFixed(0) + ' MB');
}
console.log('all', (total / 1e6).toFixed(0) + ' MB');
