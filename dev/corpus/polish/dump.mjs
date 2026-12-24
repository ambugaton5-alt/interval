// node dev/corpus/polish/dump.mjs <id> [<id> ...]   or   --collection <id>   or   --kind <kind>
// Prints the LIVE text of readings (from the built content-text.json) as JSON, one editable string per row.
// Rows of type p, quote, check carry `text` (HTML allowed: <strong>, <em>, <a href>); ol and ul carry `items`.
// Every other block type is shown for context only and cannot be edited through a polish patch.
import fs from 'node:fs';
const root = new URL('../../../', import.meta.url);
const read = (p) => JSON.parse(fs.readFileSync(new URL(p, root), 'utf8'));
const text = read('content-text.json'), meta = read('content.json');
const readings = Array.isArray(meta.readings) ? meta.readings : Object.values(meta.readings);
const args = process.argv.slice(2);
let ids = args.filter((a) => !a.startsWith('--'));
const flag = (n) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : null; };
if (flag('collection')) { const c = (Array.isArray(meta.collections) ? meta.collections : Object.values(meta.collections)).find((x) => x.id === flag('collection')); ids = (c.items || c.readings).slice(); }
if (flag('kind')) ids = readings.filter((r) => r.kind === flag('kind')).map((r) => r.id);
ids = ids.filter((x) => x !== flag('collection') && x !== flag('kind'));
const strip = (s) => String(s || '').replace(/<[^>]+>/g, '');
const out = ids.map((id) => {
  const m = readings.find((r) => r.id === id), body = text.bodies[id];
  if (!m || !body) return { id, error: 'not found' };
  const blocks = body.blocks || body;
  const figures = blocks.filter((b) => b.t === 'figure').map((b) => { const e = text.examples[b.example]; return { example: b.example, variantLabels: e ? e.variants.map((v) => v.label) : [] }; });
  const words = blocks.map((b) => strip(b.html || b.text || (b.items || []).join(' '))).join(' ').split(/\s+/).filter(Boolean).length;
  return {
    id, title: m.title, kind: m.kind, instrument: m.instrument || null, summary: m.summary, words, figures,
    blocks: blocks.map((b, i) => (b.t === 'p' || b.t === 'quote' || b.t === 'check') ? { i, t: b.t, text: b.html }
      : (b.t === 'ol' || b.t === 'ul') ? { i, t: b.t, items: b.items }
      : b.t === 'h2' || b.t === 'h3' ? { i, t: b.t, heading: b.text, locked: true }
      : { i, t: b.t, locked: true, shows: b.t === 'figure' ? b.example : b.t === 'tool' ? JSON.stringify(b).slice(0, 200) : b.t === 'table' ? JSON.stringify({ head: b.head, rows: b.rows }).slice(0, 600) : b.t === 'img' ? (b.alt || 'image') : JSON.stringify(b).slice(0, 300) }),
  };
});
console.log(JSON.stringify(out, null, 1));
