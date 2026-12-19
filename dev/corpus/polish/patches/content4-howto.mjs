// Content batch 4b (CT11), 14 Dec 2026. node howto.mjs <root> [--write]
// The six HLS pages are how-tos, not songs; "Learning songs" keeps the song studies only.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = process.argv[2];
const write = process.argv.includes('--write');
const L = (f) => path.join(root, 'dev/content/layers', f);
const HLS = ['HLS-TAB', 'HLS-READING', 'HLS-LISTEN', 'HLS-CHORDS', 'HLS-PRACTICE', 'HLS-RIFF'];

// content136.json: "kind":"song" -> "kind":"howto" in each HLS object head (text edit, proved)
const src = fs.readFileSync(L('content136.json'), 'utf8');
const spec = JSON.parse(src);
for (const id of HLS) { const r = spec.readings.filter((x) => x.id === id); assert.equal(r.length, 1, id); assert.equal(r[0].kind, 'song', id); r[0].kind = 'howto'; }
let out = src;
for (const id of HLS) {
  const head = new RegExp(`\\{"id":"${id}","slug":"[a-z-]+","kind":"song",`, 'g');
  const m = [...out.matchAll(head)];
  assert.equal(m.length, 1, id + ' head');
  out = out.replace(m[0][0], m[0][0].replace('"kind":"song",', '"kind":"howto",'));
}
assert.equal(JSON.stringify(JSON.parse(out)), JSON.stringify(spec), 'content136 equals the specification');

// inline.json (compact, round-trips): the songs shelf starts empty; conv04 and conv07 add the three studies
const srcI = fs.readFileSync(L('inline.json'), 'utf8');
assert.equal(JSON.stringify(JSON.parse(srcI)), srcI, 'inline.json round-trips');
const I = JSON.parse(srcI);
const songs = I.collections.filter((c) => c.id === 'songs');
assert.equal(songs.length, 1);
assert.deepEqual(songs[0].items, HLS);
songs[0].items = [];
const outI = JSON.stringify(I);

console.log('content136.json: 6 kinds; inline.json: songs shelf emptied of how-tos');
if (write) { fs.writeFileSync(L('content136.json'), out); fs.writeFileSync(L('inline.json'), outI); console.log('written'); } else console.log('dry run');
