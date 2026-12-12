// Structural edits to live readings, as text edits to the layer files (no JSON round trip).
//   node dev/corpus/polish/ops.mjs <ops.json>            dry run
//   node dev/corpus/polish/ops.mjs <ops.json> --write    edit dev/content/layers/*.json (then build)
//   node dev/corpus/polish/ops.mjs <ops.json> --verify   after a build: is each op live?
//
// ops.json is a list. Block numbers are the "i" that dump.mjs prints, read BEFORE any op runs.
//   { "op": "insert",  "id": "B13", "after": 18, "block": { "t": "tool", "tool": "play", ... }, "why": "" }
//   { "op": "move",    "id": "B13", "figure": "b13-barre", "after": 0, "why": "" }
//   { "op": "replace", "id": "B15", "old": "<whole string>", "new": "<whole string>", "why": "" }
// "after" must name a p, quote, check, figure, ul or ol block (a list is found by its last item). replace has no guard rails: every one is read by a person.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../..');
const dir = path.join(root, 'dev/content/layers');
const mode = process.argv.includes('--write') ? 'write' : process.argv.includes('--verify') ? 'verify' : 'dry';
const ops = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const live = JSON.parse(fs.readFileSync(path.join(root, 'content-text.json'), 'utf8'));
const body = (id) => { const b = live.bodies[id]; return b && (b.blocks || b); };
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
const text = Object.fromEntries(files.map((f) => [f, fs.readFileSync(path.join(dir, f), 'utf8')]));
const esc = (s) => JSON.stringify(s).slice(1, -1);
const count = (h, n) => h.split(n).length - 1;

// the text that pins a block down inside a layer file
const needles = (b) => {
  if (!b) return null;
  if (['p', 'quote', 'check'].includes(b.t) && b.html) return ['"' + esc(b.html) + '"'];
  if ((b.t === 'ul' || b.t === 'ol') && b.items && b.items.length) return ['"' + esc(b.items[b.items.length - 1]) + '"'];
  if (b.t === 'figure') return ['"example":"' + b.example + '"', '"example": "' + b.example + '"'];
  return null;
};
// end of the object that encloses position i (i is outside any string)
const objEnd = (s, i) => {
  let d = 0, q = false;
  for (; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '\\') i++; else if (c === '"') q = false; continue; }
    if (c === '"') q = true;
    else if (c === '{' || c === '[') d++;
    else if (c === '}' || c === ']') { if (d === 0) { if (c === '}') return i; continue; } d--; }
  }
  return -1;
};
const locate = (s, ns) => {
  let hit = null, n = 0;
  for (const x of ns) { const c = count(s, x); n += c; if (c === 1) hit = x; }
  return { n, at: n === 1 ? s.indexOf(hit) + hit.length : -1, start: n === 1 ? s.indexOf(hit) : -1 };
};

let ok = 0, bad = 0;
const fail = (o, m) => { bad++; console.log(`REFUSED ${o.id} ${o.op}: ${m}`); };
// resolve anchors against the body as it is now, before anything moves
const plan = ops.map((o) => {
  const b = body(o.id);
  if (!b) return { o, err: 'no such reading' };
  if (o.op === 'replace') return { o };
  const a = b[o.after];
  const ns = needles(a);
  if (!ns) return { o, err: `block ${o.after} (${a && a.t}) cannot be an anchor` };
  if (o.op === 'move' && !b.some((x) => x.t === 'figure' && x.example === o.figure)) return { o, err: 'figure not in reading' };
  if (o.op === 'insert' && (!o.block || !o.block.t)) return { o, err: 'no block' };
  return { o, ns, anchor: a };
});

if (mode === 'verify') {
  for (const { o } of plan) {
    const b = body(o.id);
    if (o.op === 'replace') {
      const all = JSON.stringify(b);
      if (all.includes(esc(o.new)) && !all.includes(esc(o.old))) ok++; else fail(o, 'new text not live');
      continue;
    }
    // after the build the anchor has moved; find it again by content
    const want = o.op === 'insert' ? JSON.stringify(o.block) : null;
    const k = b.findIndex((x, i) => (o.op === 'insert' ? JSON.stringify(x) === want : x.t === 'figure' && x.example === o.figure) && i > 0);
    if (k < 0) { fail(o, 'block not live'); continue; }
    const prev = b[k - 1];
    ok++;
    console.log(`  live ${o.id} ${o.op} at block ${k}, after a ${prev.t}`);
  }
  console.log(`verified ${ok} ok, ${bad} refused`);
  process.exit(bad ? 1 : 0);
}

for (const { o, err, ns } of plan) {
  if (err) { fail(o, err); continue; }
  let touched = 0, refused = false;
  for (const f of files) {
    let s = text[f];
    if (o.op === 'replace') {
      const n = count(s, esc(o.old));
      if (n > 1) { fail(o, `old text is in ${f} ${n} times`); refused = true; break; }
      if (n === 1) { text[f] = s.replace(esc(o.old), () => esc(o.new)); touched++; }
      continue;
    }
    if (o.op === 'move') {
      const fig2 = locate(s, needles({ t: 'figure', example: o.figure }));
      const a0 = locate(s, ns);
      if (fig2.n === 0 || a0.n === 0) continue;
      if (fig2.n > 1 || a0.n > 1) { fail(o, `figure or anchor is in ${f} more than once`); refused = true; break; }
      const st = s.lastIndexOf('{', fig2.start), en = objEnd(s, fig2.at);
      if (st < 0 || en < 0) { fail(o, `cannot bound the figure in ${f}`); refused = true; break; }
      const obj = s.slice(st, en + 1);
      let L = st, R = en + 1;
      const before = s.slice(0, L).match(/,\s*$/);
      if (before) L -= before[0].length; else { const after = s.slice(R).match(/^\s*,/); if (after) R += after[0].length; }
      s = s.slice(0, L) + s.slice(R);
      const a = locate(s, ns);
      const e = objEnd(s, a.at);
      if (a.n !== 1 || e < 0) { fail(o, `anchor lost in ${f}`); refused = true; break; }
      text[f] = s.slice(0, e + 1) + ',' + obj + s.slice(e + 1); touched++;
      continue;
    }
    const a = locate(s, ns);
    if (a.n === 0) continue;
    if (a.n > 1) { fail(o, `anchor is in ${f} ${a.n} times`); refused = true; break; }
    const e = objEnd(s, a.at);
    if (e < 0) { fail(o, `cannot bound the anchor in ${f}`); refused = true; break; }
    text[f] = s.slice(0, e + 1) + ',' + JSON.stringify(o.block) + s.slice(e + 1); touched++;
  }
  if (refused) continue;
  if (!touched) { fail(o, 'anchor or text not found in any layer'); continue; }
  ok++;
  console.log(`  ok ${o.id} ${o.op}${o.op === 'replace' ? '' : ' after block ' + o.after} (${touched} layer file${touched > 1 ? 's' : ''}) ${o.why || ''}`);
}
for (const f of files) { try { JSON.parse(text[f]); } catch (e) { bad++; console.log(`REFUSED: ${f} would no longer parse: ${e.message}`); } }
if (mode === 'write' && !bad) for (const f of files) if (text[f] !== fs.readFileSync(path.join(dir, f), 'utf8')) fs.writeFileSync(path.join(dir, f), text[f]);
console.log(`${mode === 'write' ? (bad ? 'NOT written' : 'written') : 'dry run'}: ${ok} ok, ${bad} refused`);
process.exit(bad ? 1 : 0);
