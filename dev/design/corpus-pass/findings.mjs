// node dev/design/corpus-pass/findings.mjs <id>
// What the 16 Dec copy audit (dev/project/audit/2026-12-16-copy/findings.json) says about one reading, and its live measurements.
import fs from 'node:fs';
const id = process.argv[2];
const f = JSON.parse(fs.readFileSync(new URL('../../project/audit/2026-12-16-copy/findings.json', import.meta.url), 'utf8'));
const item = (f.items || []).find((x) => x.id === id);
if (item) console.log(`Verdict: ${item.verdict}. Main problem: ${item.main_problem}${item.value ? `\nWhat it offers: ${item.value}` : ''}\n`);
const t = (f.title_changes || []).find((x) => x.id === id);
if (t) console.log(`Proposed title (NOT to apply, Owner hasn't decided): ${t.proposed} · ${t.why}\n`);
for (const x of f.findings.filter((x) => x.id === id)) console.log(`[${x.type}, severity ${x.severity}] ${x.where}\n  Quote: ${x.quote}\n  Why: ${x.why}\n  Suggested fix: ${x.fix}\n`);
