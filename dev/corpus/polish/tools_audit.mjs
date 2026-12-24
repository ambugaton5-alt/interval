// node dev/corpus/polish/tools_audit.mjs [--md]
// Where the live readings use the app's tools, and where they send the reader away or go quiet.
// Sound or touch on the page: figure (a playable neck), tool (tuner, chords, play, practice, changes), lens, lab, video.
import fs from 'node:fs';
const root = new URL('../../../', import.meta.url);
const read = (p) => JSON.parse(fs.readFileSync(new URL(p, root), 'utf8'));
const text = read('content-text.json'), meta = read('content.json');
const readings = Array.isArray(meta.readings) ? meta.readings : Object.values(meta.readings);
const cols = Array.isArray(meta.collections) ? meta.collections : Object.values(meta.collections);
const where = new Map(); for (const c of cols) for (const id of c.items || c.readings || []) if (!where.has(id)) where.set(id, c.id);
const LIVE = new Set(['figure', 'tool', 'lens', 'lab', 'video', 'iv-lab', 'iv-video']);
const strip = (s) => String(s || '').replace(/<[^>]+>/g, '');
const rows = readings.map((r) => {
  const blocks = (text.bodies[r.id] && (text.bodies[r.id].blocks || text.bodies[r.id])) || [];
  const kinds = {}; const types = {};
  let firstLive = -1, wordsBefore = 0, seen = false, gap = 0, maxGap = 0, sections = 0, quietSections = 0, sectionLive = true, inSection = false;
  const routes = [];
  // A bold figure name in a sentence is a play key on the page (the reader plays that variation where it is named).
  const names = new Set(); for (const b of blocks) if (b.t === 'figure') for (const v of text.examples[b.example]?.variants || []) for (const n of [v.label, ...v.label.split(' · ')]) if (n.trim().length > 3) names.add(n.trim().toLowerCase());
  let chips = 0;
  blocks.forEach((b, i) => {
    types[b.t] = (types[b.t] || 0) + 1;
    const chip = ['p', 'ol', 'ul'].includes(b.t) && [...String(b.html || (b.items || []).join(' ')).matchAll(/<strong>(.*?)<\/strong>/g)].some((m) => names.has(strip(m[1]).trim().toLowerCase()));
    if (chip) chips++;
    const live = LIVE.has(b.t) || chip;
    if (live) { const k = chip ? 'named variation' : b.t === 'tool' ? 'tool:' + b.tool : b.t; kinds[k] = (kinds[k] || 0) + 1; if (firstLive < 0) firstLive = i; seen = true; maxGap = Math.max(maxGap, gap); gap = 0; sectionLive = true; }
    const w = strip(b.html || b.text || (b.items || []).join(' ')).split(/\s+/).filter(Boolean).length;
    if (!seen) wordsBefore += w; if (!live) gap += w;
    if (b.t === 'h2') { if (inSection && !sectionLive) quietSections++; sections++; inSection = true; sectionLive = false; }
    for (const m of String(b.html || (b.items || []).join(' ')).matchAll(/href="#\/(jam|practice|fretboard|tuner|stand)[^"]*"/g)) routes.push(m[0].slice(6, -1));
  });
  if (inSection && !sectionLive) quietSections++;
  maxGap = Math.max(maxGap, gap);
  const words = blocks.map((b) => strip(b.html || b.text || (b.items || []).join(' '))).join(' ').split(/\s+/).filter(Boolean).length;
  const figs = blocks.filter((b) => b.t === 'figure').map((b) => text.examples[b.example]?.variants?.length || 0);
  const drill = blocks.some((b) => b.t === 'lens' || (b.t === 'tool' && (b.tool === 'practice' || b.tool === 'changes' || (b.tool === 'chords' && b.practice))));
  return { drill, id: r.id, col: where.get(r.id) || '(none)', kind: r.kind, title: r.title, words, live: Object.values(kinds).reduce((a, b) => a + b, 0), kinds, firstLive, wordsBefore, maxGap, sections, quietSections, routes, variants: figs.reduce((a, b) => a + b, 0), types };
});
const flag = (r) => [
  r.live === 0 && 'nothing to play or touch',
  r.kind === 'lesson' && r.wordsBefore > 90 && `first sound after ${r.wordsBefore} words`,
  r.kind === 'lesson' && r.maxGap > 260 && `${r.maxGap} words in a row with nothing to play`,
  r.routes.length && `sends the reader away: ${[...new Set(r.routes)].join(', ')}`,
  r.kind === 'lesson' && !r.drill && 'no drill or practice card',
].filter(Boolean);
if (process.argv.includes('--md')) {
  const used = {}; for (const r of rows) for (const k in r.kinds) used[k] = (used[k] || 0) + r.kinds[k];
  const out = ['| Reading | Path | Words | Plays or touches | First sound after | Longest quiet run | Flags |', '|---|---|---|---|---|---|---|'];
  for (const r of rows) out.push(`| ${r.id} ${r.title} | ${r.col} | ${r.words} | ${Object.entries(r.kinds).map(([k, n]) => `${k.replace('tool:', '')}${n > 1 ? ' ×' + n : ''}`).join(', ') || 'none'} | ${r.wordsBefore} words | ${r.maxGap} words | ${flag(r).join('; ') || ''} |`);
  console.log(`Tools in use across ${rows.length} readings: ${Object.entries(used).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k.replace('tool:', '')} ${n}`).join(', ')}.\n\n${out.join('\n')}`);
} else {
  const used = {}; for (const r of rows) for (const k in r.kinds) used[k] = (used[k] || 0) + r.kinds[k];
  console.log('in use', JSON.stringify(used));
  const types = {}; for (const r of rows) for (const k in r.types) types[k] = (types[k] || 0) + r.types[k]; console.log('block types', JSON.stringify(types));
  const tally = {}; for (const r of rows) for (const f of flag(r)) { const k = f.replace(/\d+/g, 'N').replace(/: .*/, ''); (tally[k] = tally[k] || []).push(r.id); }
  for (const k in tally) console.log(`\n${k} (${tally[k].length}): ${tally[k].join(' ')}`);
}
