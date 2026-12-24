// S-M · Write the band. Put drafted tracks into the library, in place, after they validate.
//   node dev/project/library/apply.mjs drafts/four-chords-g.json [more files]   (paths relative to this folder or absolute)
//   --dry   validate and report only
// Each draft is one complete track object with an id that already exists, so saved songs, links and aliases still resolve.
// Writes dev/src/band/tracks-v2.json (2-space JSON, as before). Run `node dev/tools/build_node.mjs build` afterwards.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SRC, readLibrary, validate } from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const lib = readLibrary();
let bad = 0;
for (const f of args.filter((a) => !a.startsWith('--'))) {
  const d = JSON.parse(readFileSync(path.isAbsolute(f) ? f : path.join(here, f), 'utf8'));
  const i = lib.tracks.findIndex((x) => x.id === d.id);
  // A draft lists only what it changes; every other field is kept from the track in the library.
  const t = i >= 0 ? { ...lib.tracks[i], ...d } : d;
  delete t.$draft;
  if (i < 0) { bad++; console.log(`refuse ${f}: no track ${t.id} in the library (new tracks need an explicit decision)`); continue; }
  const old = lib.tracks[i];
  const lost = (old.aliases || []).filter((a) => !(t.aliases || []).includes(a));
  if (lost.length) { bad++; console.log(`refuse ${t.id}: would drop aliases ${lost.join(', ')}`); continue; }
  const problems = await validate(t);
  if (problems.length) { bad++; console.log(`refuse ${t.id}:\n  ` + problems.join('\n  ')); continue; }
  lib.tracks[i] = t;
  console.log(`${dry ? 'ok (dry)' : 'applied'} ${t.id} · ${t.title}`);
}
if (!dry && !bad) {
  lib.updated = new Date().toISOString().slice(0, 10);
  writeFileSync(SRC, JSON.stringify(lib, null, 2) + '\n');
}
process.exitCode = bad ? 1 : 0;
