// Content batch 4a (CT11 titles, Owner K4), 14 Dec 2026. node retitle.mjs <root> [--write]
// One lesson, one title on every instrument. content136.json is edited as text and proved against the parsed spec.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = process.argv[2];
const write = process.argv.includes('--write');
const L = (f) => path.join(root, 'dev/content/layers', f);

export const TITLES = {
  u00: ['Tune up and hold the ukulele', 'Tune up and meet the strings'],
  bs00: ['Tune up and meet the bass', 'Tune up and meet the strings'],
  bj00: ['Tune up and meet the banjo', 'Tune up and meet the strings'],
  ub00: ['Tune up and meet the baritone ukulele', 'Tune up and meet the strings'],
  ub01: ['Long notes, short notes', 'Play and stop a note'],
  u03: ['Play C and Am chords', 'Play your first two chords'],
  ub02: ['Your first two chords: G and C', 'Play your first two chords'],
  bj03: ['G, C and D', 'Play your first three chords'],
  u04: ['Change between Am and F', 'Change chords on the beat'],
  B06: ['Compare two-note distances', 'Measure the distance between notes'],
  u06: ['Measure the distance between notes', 'Measure the distance between notes'],
  u08: ['Hear major and minor chords', 'Change a major chord to minor'],
  u09: ['Find a note in another place', 'Find the same note on another string'],
  B10: ['Make a two-bar tune', 'Make a short tune'],
  u12: ['Improvise with five notes', 'Improvise your first phrase'],
  ub05: ['Improvise with five notes', 'Improvise your first phrase'],
  u11: ['Add G and play the four-chord loop', 'Play the four-chord loop'],
  ub04: ['The island strum and the four-chord loop', 'Play the four-chord loop'],
  bj04: ['Your first tune: Oh! Susanna', 'Your first song: Oh! Susanna'],
};
const LINK_OLD = '<a href="#/library/B06">Compare two-note distances</a>';
const LINK_NEW = '<a href="#/library/B06">Measure the distance between notes</a>';

const one = (arr, pred, what) => { const h = arr.filter(pred); assert.equal(h.length, 1, what + ': ' + h.length); return h[0]; };
const swapIn = (x, what) => { // the one string anywhere in x holding LINK_OLD
  let n = 0;
  const walk = (o) => {
    if (Array.isArray(o)) return o.map((v) => (typeof v === 'string' && v.includes(LINK_OLD) ? (n++, v.replace(LINK_OLD, LINK_NEW)) : walk(v)));
    if (o && typeof o === 'object') { for (const k of Object.keys(o)) o[k] = typeof o[k] === 'string' && o[k].includes(LINK_OLD) ? (n++, o[k].replace(LINK_OLD, LINK_NEW)) : walk(o[k]); }
    return o;
  };
  const out = walk(x);
  assert.equal(n, 1, what + ' link');
  return out;
};

// ---------- content136.json ----------
const src = fs.readFileSync(L('content136.json'), 'utf8');
const spec = JSON.parse(src);
for (const [id, [oldT, newT]] of Object.entries(TITLES)) {
  const r = one(spec.readings, (x) => x.id === id, id);
  assert.equal(r.title, oldT, id + ' title');
  r.title = newT;
}
const bc2 = one(spec.readings, (x) => x.id === 'BC2', 'BC2');
bc2.blocks = swapIn(bc2.blocks, 'BC2 content136');

const spans = [];
{ const st = []; let q = false;
  for (let i = 0; i < src.length; i++) { const ch = src[i];
    if (q) { if (ch === '\\') i++; else if (ch === '"') q = false; continue; }
    if (ch === '"') q = true; else if (ch === '{') st.push(i); else if (ch === '}') spans.push([st.pop(), i + 1]); } }
const byStart = new Map(spans.map((s) => [s[0], s]));
const innermost = (at) => spans.filter(([a, b]) => a <= at && at < b).sort((x, y) => (x[1] - x[0]) - (y[1] - y[0]))[0];
const esc = (s) => JSON.stringify(s).slice(1, -1);
const cuts = [];
for (const [id, [oldT, newT]] of Object.entries(TITLES)) {
  if (oldT === newT) continue;
  const head = `{"id":"${id}",`;
  assert.equal(src.split(head).length - 1, 1, id + ' object');
  const span = byStart.get(src.indexOf(head));
  const needle = `"title":"${esc(oldT)}"`;
  let at = src.indexOf(needle, span[0]), hit = -1;
  while (at >= 0 && at < span[1]) { if (innermost(at) === span) { assert.equal(hit, -1, id + ' two titles'); hit = at; } at = src.indexOf(needle, at + 1); }
  assert.ok(hit > 0, id + ' title found');
  cuts.push([hit, hit + needle.length, `"title":"${esc(newT)}"`]);
}
{ const n = esc(LINK_OLD); const bcSpan = byStart.get(src.indexOf('{"id":"BC2",')); const at = src.indexOf(n, bcSpan[0]);
  assert.ok(at > 0 && at < bcSpan[1] && src.split(n).length === 2, 'BC2 link in content136'); cuts.push([at, at + n.length, esc(LINK_NEW)]); }
cuts.sort((x, y) => y[0] - x[0]);
let out = src;
for (const [a, b, r] of cuts) out = out.slice(0, a) + r + out.slice(b);
assert.equal(JSON.stringify(JSON.parse(out)), JSON.stringify(spec), 'content136 equals the specification');

// ---------- corpus.json: BC2's live table ----------
const srcC = fs.readFileSync(L('corpus.json'), 'utf8');
assert.equal(JSON.stringify(JSON.parse(srcC), null, 2) + '\n', srcC);
const C = JSON.parse(srcC);
const p = one(C.patches, (x) => x.reading === 'BC2' && x.replaceBlocks, 'BC2 patch');
p.replaceBlocks = swapIn(p.replaceBlocks, 'BC2 corpus');
const outC = JSON.stringify(C, null, 2) + '\n';

console.log(`content136.json: ${cuts.length} edits; corpus.json: BC2 link`);
if (write) { fs.writeFileSync(L('content136.json'), out); fs.writeFileSync(L('corpus.json'), outC); console.log('written'); } else console.log('dry run');
