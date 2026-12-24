// Content batch 5 (CT6), 14 Dec 2026: one stock phrase inside LX-MODES's lab (a field apply.mjs does not reach). node modes-note.mjs <root> [--write]
import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const root = process.argv[2], write = process.argv.includes('--write');
const OLD = 'a sound that turns up in flamenco and a great deal of metal.', NEW = 'a sound that turns up in flamenco and in plenty of metal.';
for (const f of ['content136.json', 'lib3.json']) {
  const p = path.join(root, 'dev/content/layers', f), s = fs.readFileSync(p, 'utf8');
  assert.equal(s.split(OLD).length, 2, f);
  const out = s.replace(OLD, NEW);
  const spec = JSON.stringify(JSON.parse(s)).replace(OLD, NEW);
  assert.equal(JSON.stringify(JSON.parse(out)), spec, f + ' equals the specification');
  if (write) fs.writeFileSync(p, out);
  console.log(f, write ? 'written' : 'dry run');
}
