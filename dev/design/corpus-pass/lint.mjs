// node dev/design/corpus-pass/lint.mjs [id ...]
// Validates the drafts in dev/design/corpus-pass/readings/ and examples/ as one batch, the way a staged build does,
// so links between drafts resolve. Prints errors and warnings per file. Writes nothing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCorpusMarkdown } from '../../corpus/markdown.mjs';
import { validateParsedItem } from '../../corpus/store.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../..'), dir = path.join(here, 'readings');
const want = process.argv.slice(2);
const items = [];
for (const d of [dir, path.join(here, 'examples')]) {
  if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).filter((f) => f.endsWith('.md'))) {
    try { items.push({ f, parsed: parseCorpusMarkdown(fs.readFileSync(path.join(d, f), 'utf8'), { filePath: path.join(d, f), root }) }); }
    catch (e) { if (!process.argv.slice(2).length || process.argv.includes(f.replace(/\.md$/, ''))) { console.log('FAIL ' + f + '\n  ERROR could not parse: ' + e.message); process.exitCode = 1; } }
  }
}
const extraReadings = items.filter((x) => x.parsed.domain === 'reading').map((x) => x.parsed.reading.id);
const extraExamples = items.flatMap((x) => [...(x.parsed.inlineExamples || []).map((e) => e.id), ...(x.parsed.example ? [x.parsed.example.id] : [])]);
let bad = 0;
for (const { f, parsed } of items) {
  const id = parsed.reading?.id || parsed.example?.id || parsed.id;
  if (want.length && !want.includes(id)) continue;
  const v = validateParsedItem(parsed, { root, extraReadings, extraExamples });
  console.log(`${v.errors.length ? 'FAIL' : 'ok  '} ${f}${v.warnings.length ? ` · ${v.warnings.length} warning(s)` : ''}`);
  for (const e of v.errors) console.log('  ERROR ' + e);
  for (const w of v.warnings) console.log('  warn  ' + w);
  bad += v.errors.length;
}
process.exitCode = bad || process.exitCode ? 1 : 0;
