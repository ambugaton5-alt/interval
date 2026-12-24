// S-M · Write the band. Validate and score Jam tracks against the library standard.
//   node dev/project/library/check.mjs                 every track in dev/src/band/tracks-v2.json
//   node dev/project/library/check.mjs four-chords-g   one or more ids (with or without "v2:")
//   node dev/project/library/check.mjs --file x.json   a draft track file ({...} or [{...}])
//   --json                                            machine-readable
import { readFileSync } from 'node:fs';
import { readLibrary, validate, measure, grade } from './lib.mjs';

const args = process.argv.slice(2);
const json = args.includes('--json');
let tracks;
const fi = args.indexOf('--file');
if (fi >= 0) { tracks = [(await import('./lib.mjs')).fromDraft(args[fi + 1])]; }
else {
  const lib = readLibrary().tracks;
  const ids = args.filter((a) => !a.startsWith('--')).map((a) => (a.startsWith('v2:') ? a : 'v2:' + a));
  tracks = ids.length ? ids.map((id) => lib.find((t) => t.id === id) || (() => { throw Error('No track ' + id); })()) : lib;
}
let bad = 0;
const rows = [];
for (const t of tracks) {
  const problems = await validate(t);
  if (problems.length) { bad++; console.log(`INVALID ${t.id}\n  ` + problems.join('\n  ')); continue; }
  const m = await measure(t);
  const g = grade(m, t);
  rows.push({ ...m, misses: g });
  if (!json) {
    console.log(`${g.filter((x) => !x.startsWith('(')).length ? 'below ' : 'meets '} ${t.id} · ${m.seconds} s · ${m.bars} bars · contrast ${m.contrastDb} dB [${m.secLevelDb.join(' ')}] · rests ${m.sectionsWithRest} · 2-chord ${m.twoChordBars} slash ${m.slashBars} held ${m.heldBars} · mid ${m.midPerBar}/bar · low ${m.lowNonBass} · drum SD ${m.drumVelSD}`);
    for (const x of g) console.log('       - ' + x);
  }
}
if (json) console.log(JSON.stringify(rows, null, 1));
else console.log(`\n${tracks.length} tracks · ${bad} invalid · ${rows.filter((r) => !r.misses.some((x) => !x.startsWith('('))).length} meet the standard`);
process.exitCode = bad ? 1 : 0;
