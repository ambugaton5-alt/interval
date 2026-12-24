// node dev/corpus/polish/view.mjs <id> [<id> ...]   or   --collection <id>
// A reviewer's view of LIVE readings (from the built content-text.json): every block in order, in full.
// Unlike dump.mjs it also prints what a polish patch cannot reach: title, summary, headings, captions, table cells,
// tool, lens and lab text, and for each figure its variations with their captions and the notes they actually play
// (string:fret=pitch, strums in brackets), so prose can be checked against what sounds.
// Read-only. Editable strings for apply.mjs still come from dump.mjs, byte for byte.
import fs from 'node:fs';
const root = new URL('../../../', import.meta.url);
const read = (p) => JSON.parse(fs.readFileSync(new URL(p, root), 'utf8'));
const text = read('content-text.json'), meta = read('content.json');
const readings = Array.isArray(meta.readings) ? meta.readings : Object.values(meta.readings);
const cols = Array.isArray(meta.collections) ? meta.collections : Object.values(meta.collections);
const args = process.argv.slice(2);
const ci = args.indexOf('--collection');
let ids = args.filter((a, i) => !a.startsWith('--') && i !== ci + 1 || ci < 0 && !a.startsWith('--'));
if (ci >= 0) { const c = cols.find((x) => x.id === args[ci + 1]); ids = (c.items || c.readings).slice(); }
// Figures store pitch numbers only, so a black-key note is printed both ways (C♯/D♭): the spelling is the prose’s job.
const NAMES = ['C', 'C♯/D♭', 'D', 'D♯/E♭', 'E', 'F', 'F♯/G♭', 'G', 'G♯/A♭', 'A', 'A♯/B♭', 'B'];
const pitch = (m) => NAMES[m % 12] + (Math.floor(m / 12) - 1);
const notes = (score, bpm) => {
  const beat = (at) => bpm ? '@' + String(Math.round((at * bpm / 60 + 1) * 100) / 100) + ' ' : '';
  const out = []; let group = [], t = -9;
  const flush = () => { if (group.length) out.push(beat(t) + (group.length > 1 ? '[' + group.join(' ') + ']' : group[0])); group = []; };
  for (const n of [...(score || [])].sort((a, b) => a.at - b.at)) {
    const s = n.contact ? `${n.contact.string}:${n.contact.fret}=${pitch(n.midi)}` : n.midi != null ? pitch(n.midi) : (n.kind || 'x');
    if (n.at - t > 0.05) flush();
    if (!group.length) t = n.at;
    group.push(s);
  }
  flush();
  return out.length > 64 ? out.slice(0, 64).join(' ') + ` … (${out.length} events)` : out.join(' ');
};
for (const id of ids) {
  const m = readings.find((r) => r.id === id), body = text.bodies[id];
  if (!m || !body) { console.log(`\n######## ${id}: not found`); continue; }
  const blocks = body.blocks || body;
  const col = cols.find((c) => (c.items || c.readings || []).includes(id));
  console.log(`\n######## ${id} · ${m.kind} · ${m.instrument || 'any'} · in ${col ? col.id : 'no path'}\nTITLE: ${m.title}\nSUMMARY: ${m.summary}`);
  blocks.forEach((b, i) => {
    if (['p', 'quote', 'check'].includes(b.t)) console.log(`[${i} ${b.t}] ${b.html}`);
    else if (b.t === 'ol' || b.t === 'ul') console.log(`[${i} ${b.t}]\n` + b.items.map((x) => '    - ' + x).join('\n'));
    else if (b.t === 'h2' || b.t === 'h3') console.log(`[${i} ${b.t}] ## ${b.text}`);
    else if (b.t === 'figure') {
      const e = text.examples[b.example];
      console.log(`[${i} figure] ${b.example}${b.title ? ' · block title: ' + b.title : ''}`);
      if (!e) { console.log('    (no such example)'); return; }
      console.log(`    example title: ${e.title}${e.description ? ' · description: ' + e.description : ''}`);
      const seen = new Map();
      for (const v of e.variants || []) seen.set(v.label, (seen.get(v.label) || 0) + 1);
      const done = new Set();
      for (const v of e.variants || []) {
        if (done.has(v.label)) continue; done.add(v.label);
        console.log(`    variation “${v.label}” · ${v.tempo || v.bpm || e.bpm || '?'} bpm${v.description ? ' · caption: ' + v.description : ''}${v.changed ? ' · changed: ' + v.changed : ''}${v.stayed ? ' · stayed: ' + v.stayed : ''}${seen.get(v.label) > 1 ? ` · (first of ${seen.get(v.label)} tunings shown${v.register ? ': ' + v.register : ''})` : ''}`);
        console.log(`        plays (@beat, counting from 1): ${notes(v.score, v.tempo || v.bpm || e.bpm)}`);
      }
    } else if (b.t === 'table') console.log(`[${i} table] head: ${JSON.stringify(b.head)}${b.caption ? ' · caption: ' + b.caption : ''}\n` + (b.rows || []).map((r) => '    | ' + r.join(' | ')).join('\n'));
    else { const o = { ...b }; delete o.t; console.log(`[${i} ${b.t}] ${JSON.stringify(o)}`); }
  });
}
