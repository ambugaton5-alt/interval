// node dev/design/corpus-pass/inventory.mjs [--md]
// Every live reading, measured for the tools pass: where the first sound comes, the longest quiet stretch,
// practice cards (they no longer show, ADR-095) and the words around them that still point at one,
// and how many 16 Dec copy-audit findings name the reading.
import fs from 'node:fs';
const root = new URL('../../../', import.meta.url);
const read = (p) => JSON.parse(fs.readFileSync(new URL(p, root), 'utf8'));
const list = read('content.json'), text = read('content-text.json'), audit = read('dev/project/audit/2026-12-16-copy/findings.json');
const where = new Map();
for (const c of list.collections) c.items.forEach((id, i) => where.has(id) || where.set(id, `${c.id} ${i + 1}`));
const found = {};
for (const f of audit.findings) found[f.id] = (found[f.id] || 0) + 1;
const words = (s) => String(s || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const SOUND = new Set(['figure', 'lab', 'lens', 'video']);
const DEAD = /\b(drill|press start|start the|counter|streak|score|scored|card below|the card|rep(s|etition)?\b|round of|times in a row|until it says|tick)/i;
const rows = [];
for (const r of list.readings) {
  if (r.kind === 'question' || String(r.id).includes('.')) continue;
  const b = (text.bodies || text.readings || {})[r.id];
  const blocks = b?.blocks || [];
  let total = 0, first = null, run = 0, worst = 0, practice = 0, pointers = [];
  blocks.forEach((x, i) => {
    const live = SOUND.has(x.t) || (x.t === 'tool' && x.tool !== 'practice');
    if (x.t === 'tool' && x.tool === 'practice') practice++;
    if (live) { if (first === null) first = total; worst = Math.max(worst, run); run = 0; return; }
    const s = x.text || x.html || (x.items || []).join(' ') || '';
    const n = words(s); total += n; run += n;
    if (DEAD.test(s.replace(/<[^>]+>/g, ''))) pointers.push(i);
  });
  worst = Math.max(worst, run);
  rows.push({ id: r.id, kind: r.kind, inst: r.instrument || 'all', title: r.title, place: where.get(r.id) || '-', words: total, first: first ?? total, quiet: worst, practice, pointers: pointers.length, audit: found[r.id] || 0 });
}
const out = process.argv.includes('--md') ? ['| id | kind | instrument | place | title | words | first sound | longest quiet | practice cards | lines pointing at a drill | audit findings |', '|---|---|---|---|---|---|---|---|---|---|---|', ...rows.map((r) => `| ${r.id} | ${r.kind} | ${r.inst} | ${r.place} | ${r.title} | ${r.words} | ${r.first} | ${r.quiet} | ${r.practice} | ${r.pointers} | ${r.audit} |`)].join('\n') : JSON.stringify(rows);
process.stdout.write(out + '\n');
