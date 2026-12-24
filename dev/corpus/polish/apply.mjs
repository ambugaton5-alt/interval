// node dev/corpus/polish/apply.mjs <patch.json> [--write]
// A polish patch is [{ id, old, new, why? }]: `old` is one whole editable string of reading `id` exactly as dump.mjs
// printed it (a paragraph, a quote, a check, or one list item), `new` is its replacement.
// The patch is applied to the layer files as text, so nothing else in a layer moves. An edit is refused when:
//   the old string is not in the live reading, or is in a layer more than once per file;
//   the new string brings in a number, a "string N" or "fret N", a link or a bold figure name the old one did not have,
//     or drops a link or a bold figure name (numbers dropped are reported, not refused);
//   the new string breaks a hard voice rule.
// Without --write it only reports. After --write, run the corpus preservation test and the build, then `--verify`.
import fs from 'node:fs';
import { lintTessVoice } from '../voice.mjs';
const root = new URL('../../../', import.meta.url);
const P = (p) => new URL(p, root);
const args = process.argv.slice(2), file = args.find((a) => !a.startsWith('--'));
const write = args.includes('--write'), verify = args.includes('--verify');
const patch = JSON.parse(fs.readFileSync(file, 'utf8'));
const text = JSON.parse(fs.readFileSync(P('content-text.json'), 'utf8'));
const dir = P('dev/content/layers/');
const layers = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => ({ f, raw: fs.readFileSync(new URL(f, dir), 'utf8'), dirty: false }));
const strip = (s) => String(s).replace(/<[^>]+>/g, ' ');
const strings = (id) => { const b = text.bodies[id]; const blocks = (b && (b.blocks || b)) || []; const out = []; for (const x of blocks) { if (['p', 'quote', 'check'].includes(x.t)) out.push(x.html); if (['ol', 'ul'].includes(x.t)) out.push(...x.items); } return out; };
const labels = (id) => { const b = text.bodies[id]; const blocks = (b && (b.blocks || b)) || []; return new Set(blocks.filter((x) => x.t === 'figure').flatMap((x) => (text.examples[x.example]?.variants || []).map((v) => v.label))); };
const count = (hay, needle) => hay.split(needle).length - 1;
const nums = (s) => (strip(s).match(/\d+(?:[.,]\d+)?/g) || []);
const hrefs = (s) => (String(s).match(/href="[^"]*"/g) || []).sort();
const bolds = (s) => (String(s).match(/<strong>(.*?)<\/strong>/g) || []).map((x) => x.replace(/<\/?strong>/g, ''));
const places = (s) => (strip(s).match(/\b(?:strings?|frets?|bars?|beats?|fingers?) \d+(?:(?:, | and | to |–)\d+)*/gi) || []).map((x) => x.toLowerCase());
let ok = 0, refused = 0, notes = 0;
const say = (kind, e, msg) => { console.log(`${kind} ${e.id}: ${msg}\n     old: ${String(e.old).slice(0, 110)}\n     new: ${String(e.new).slice(0, 110)}`); };
for (const e of patch) {
  if (verify) { const live = strings(e.id); if (live.includes(e.new) && !live.includes(e.old)) ok++; else { refused++; say('NOT LIVE', e, 'the built text does not carry this edit'); } continue; }
  if (e.old === e.new) continue;
  const problems = [];
  if (!strings(e.id).includes(e.old)) problems.push('old string is not an editable string of this reading');
  const needle = JSON.stringify(e.old), hits = layers.map((L) => count(L.raw, needle));
  if (!hits.some(Boolean)) problems.push('old string is in no layer file as written');
  if (hits.some((n) => n > 1)) problems.push('old string appears more than once in a layer');
  const oldN = nums(e.old), newN = nums(e.new);
  const added = newN.filter((n) => !oldN.includes(n));
  if (added.length) problems.push(`new numbers: ${added.join(' ')}`);
  const oldP = places(e.old), newP = places(e.new);
  const addedP = newP.filter((p) => !oldP.includes(p));
  if (addedP.length) problems.push(`new places: ${addedP.join(' | ')}`);
  if (hrefs(e.old).join() !== hrefs(e.new).join()) problems.push('links changed');
  const L = labels(e.id), keep = bolds(e.old).filter((b) => L.has(b)), has = bolds(e.new);
  for (const b of keep) if (!has.includes(b)) problems.push(`dropped figure name “${b}”`);
  for (const b of has) if (!bolds(e.old).includes(b) && L.has(b)) problems.push(`added figure name “${b}”`);
  const v = lintTessVoice(e.new, { domain: 'reading', kind: 'reference' });
  for (const x of v.errors) problems.push(`voice: ${x.message}`);
  if (/[A-G][#b]\b/.test(strip(e.new)) || /["']/.test(strip(e.new).replace(/\b\d+'/g, ''))) problems.push('ASCII accidental or straight quote');
  if (/\byou(’ll)? (feel|felt)\b|\bpractis/i.test(e.new)) problems.push('claims what the player feels, or UK practise');
  if (problems.length) { refused++; say('REFUSED', e, problems.join('; ')); continue; }
  const droppedN = oldN.filter((n) => !newN.includes(n)), droppedP = oldP.filter((p) => !newP.includes(p));
  if (droppedN.length || droppedP.length) { notes++; say('note', e, `dropped ${[...droppedP, ...droppedN].join(' | ')}`); }
  ok++;
  if (write) for (const Lr of layers) if (count(Lr.raw, needle) === 1) { Lr.raw = Lr.raw.replace(needle, () => JSON.stringify(e.new)); Lr.dirty = true; }
}
if (write && !refused) for (const Lr of layers) if (Lr.dirty) fs.writeFileSync(new URL(Lr.f, dir), Lr.raw);
console.log(`${verify ? 'verified' : write ? (refused ? 'NOTHING WRITTEN:' : 'written:') : 'dry run:'} ${ok} ok, ${refused} refused, ${notes} with a dropped number to read. ${patch.length} edits in ${new Set(patch.map((e) => e.id)).size} readings.`);
process.exit(refused ? 1 : 0);
