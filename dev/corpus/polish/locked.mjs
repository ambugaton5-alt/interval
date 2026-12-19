// node dev/corpus/polish/locked.mjs <locked.json> [--write]      then build, then:  --verify
// Applies proposals for text a polish patch cannot reach: summaries, headings, figure captions and descriptions,
// table cells and captions, tool / lens / lab / img / checkpoint text. Each entry is { id, where, old, new, why }.
// `old` is matched as a whole JSON string value in dev/content/layers/*.json and every copy is replaced.
// Refused when: old and new are the same; old is not a live string of reading `id` (its summary, its body or a figure
// it shows); the same live string also belongs to another reading; two entries give one `old` two different
// replacements; a link, #/route, figure label or number changes; or the new text breaks a hard voice rule.
// Titles, variation labels, ids, routes and tool parameters are out of scope by design: other pages point at them.
import fs from 'node:fs';
import { lintTessVoice } from '../voice.mjs';
const root = new URL('../../../', import.meta.url);
const P = (p) => new URL(p, root);
const args = process.argv.slice(2), file = args.find((a) => !a.startsWith('--'));
const write = args.includes('--write'), verify = args.includes('--verify');
const list = JSON.parse(fs.readFileSync(file, 'utf8'));
const text = JSON.parse(fs.readFileSync(P('content-text.json'), 'utf8'));
const meta = JSON.parse(fs.readFileSync(P('content.json'), 'utf8'));
const readings = Array.isArray(meta.readings) ? meta.readings : Object.values(meta.readings);
const dir = P('dev/content/layers/');
const layers = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => ({ f, raw: fs.readFileSync(new URL(f, dir), 'utf8'), dirty: false }));
// every string value inside an object, recursively
const strings = (o, out = []) => { if (typeof o === 'string') out.push(o); else if (o && typeof o === 'object') for (const v of Object.values(o)) strings(v, out); return out; };
const own = new Map();   // reading id -> Set of live strings it owns
for (const r of readings) {
  const s = new Set(strings({ summary: r.summary }));
  const b = text.bodies[r.id]; const blocks = (b && (b.blocks || b)) || [];
  for (const x of blocks) { for (const v of strings(x)) s.add(v); if (x.t === 'figure' && text.examples[x.example]) for (const v of strings(text.examples[x.example])) s.add(v); }
  own.set(r.id, s);
}
const owners = (str) => [...own].filter(([, s]) => s.has(str)).map(([id]) => id);
const nums = (s) => (String(s).match(/\d+(?:\.\d+)?/g) || []).sort().join(' ');
const routes = (s) => (String(s).match(/#\/[^\s"<)]*|href="[^"]*"/g) || []).sort().join(' ');
const count = (hay, needle) => hay.split(needle).length - 1;
const seen = new Map();
let ok = 0, refused = 0;
for (const e of list) {
  if (verify) { const o = owners(e.new); if (o.includes(e.id) && !owners(e.old).includes(e.id)) ok++; else { refused++; console.log(`NOT LIVE ${e.id} · ${e.where}: ${e.new.slice(0, 90)}`); } continue; }
  const no = (m) => { refused++; console.log(`REFUSED ${e.id} · ${e.where}: ${m}\n     old: ${String(e.old).slice(0, 100)}`); };
  if (e.old === e.new) { no('no change'); continue; }
  if (seen.has(e.old) && seen.get(e.old) !== e.new) { no('another entry gives this text a different replacement'); continue; }
  seen.set(e.old, e.new);
  const o = owners(e.old);
  if (!o.includes(e.id)) { no('old is not a live string of this reading'); continue; }
  if (o.length > 1 && e.shared !== true) { no(`the same text is live in ${o.join(', ')}`); continue; }
  if (e.numbers !== true && nums(e.old) !== nums(e.new)) { no(`numbers differ: [${nums(e.old)}] → [${nums(e.new)}]`); continue; }
  if (routes(e.old) !== routes(e.new)) { no('a link or route changed'); continue; }
  const v = lintTessVoice(e.new, { domain: 'reading', kind: 'reference' });
  if (v.errors.length) { no('voice: ' + v.errors.map((x) => x.message).join('; ')); continue; }
  if (/—/.test(e.new) || /(^|[\s(])["']|["'](?=[\s.,;:)]|$)/.test(e.new)) { no('em dash or straight quote'); continue; }
  const needle = JSON.stringify(e.old), hits = layers.reduce((n, L) => n + count(L.raw, needle), 0);
  if (!hits) { no('not found in any layer file as a whole value'); continue; }
  ok++;
  console.log(`ok ${e.id} · ${e.where} · ${hits} cop${hits === 1 ? 'y' : 'ies'}${e.numbers ? ' · numbers: ' + nums(e.old) + ' → ' + nums(e.new) : ''}`);
  if (write) for (const L of layers) if (L.raw.includes(needle)) { L.raw = L.raw.split(needle).join(JSON.stringify(e.new)); L.dirty = true; }
}
if (write && !refused) for (const L of layers) if (L.dirty) fs.writeFileSync(new URL(L.f, dir), L.raw);
console.log(`${verify ? 'verified' : write ? (refused ? 'NOTHING WRITTEN:' : 'written:') : 'dry run:'} ${ok} ok, ${refused} refused of ${list.length}.`);
process.exit(refused ? 1 : 0);
