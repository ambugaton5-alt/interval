// Exact-once text replacements in the plain-text corpus sources (terms, Stand facts, progressions, lick book).
//   node dev/corpus/polish/textpatch.mjs <patch.json> [--write]
// patch.json: [{ "file": "dev/content/terms/01-pitch-neck.txt", "old": "...", "new": "...", "why": "" }]
// An entry with "numbers": true may add numbers (each is printed for review). "old" is text exactly as it sits in the file (one whole field value or sentence), found exactly once.
// Refuses: a file outside the list below, old not found once, any number added or changed, a hard voice word,
// a changed {token}, #/route or [[...]] in the text, and a Stand card over 240 characters.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../..');
const ALLOWED = [/^dev\/content\/terms\/[\w-]+\.txt$/, /^dev\/content\/facts\/facts\.py\.txt$/, /^dev\/src\/band\/progressions\.json$/, /^dev\/src\/partner\/lickbook\.md$/];
const BANNED = /\b(let[’']s|great job|magic(al)?|journey|unlock\w*|deep dive|dive|secret|superpower|game-changer|here[’']s the thing|the real trick|it turns out|practis\w+|the most famous|you[’']ll feel)\b/i;
const nums = (s) => (s.match(/\d+(\.\d+)?/g) || []).sort().join(' ');
const toks = (s) => (s.match(/\{[^}]*\}|#\/[^\s"|)]*|\[\[[^\]]*\]\]/g) || []).sort().join(' ');
const write = process.argv.includes('--write');
const patch = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const text = {};
let ok = 0, bad = 0;
for (const e of patch) {
  const no = (m) => { bad++; console.log(`REFUSED ${e.file}: ${m}\n   ${String(e.old).slice(0, 90)}`); };
  if (!ALLOWED.some((r) => r.test(e.file))) { no('file not allowed'); continue; }
  text[e.file] ??= fs.readFileSync(path.join(root, e.file), 'utf8');
  const s = text[e.file];
  const n = s.split(e.old).length - 1;
  if (n !== 1) { no(`old text found ${n} times`); continue; }
  if (e.old === e.new) { no('no change'); continue; }
  const newNums = (e.new.match(/\d+(\.\d+)?/g) || []), oldNums = (e.old.match(/\d+(\.\d+)?/g) || []);
  if (!e.numbers && newNums.some((x) => !oldNums.includes(x))) { no(`number added: ${newNums.filter((x) => !oldNums.includes(x)).join(' ')}`); continue; }
  if (toks(e.old) !== toks(e.new)) { no('a {token}, route or [[tool]] changed'); continue; }
  const b = e.new.match(BANNED); if (b && !BANNED.test(e.old)) { no(`voice: ${b[0]}`); continue; }
  if (/\u2014/.test(e.new) && !/\u2014/.test(e.old)) { no('em dash added'); continue; }
  if (/\n/.test(e.new) !== /\n/.test(e.old)) { no('line break added or removed'); continue; }
  if (e.file.endsWith('facts.py.txt') && e.new.length > 240) { no(`card text ${e.new.length} characters`); continue; }
  if (e.file.endsWith('.json') && (/"/.test(e.new) || /\\/.test(e.new))) { no('double quote or backslash in JSON text'); continue; }
  if (e.file.endsWith('facts.py.txt') && /"/.test(e.new) !== /"/.test(e.old)) { no('straight double quote changed in a Python string'); continue; }
  if (e.numbers && newNums.some((x) => !oldNums.includes(x))) console.log(`  numbers added in ${e.file}: ${newNums.filter((x) => !oldNums.includes(x)).join(' ')} :: ${e.new.slice(0, 80)}`);
  if (nums(e.old) !== nums(e.new)) console.log(`  note ${e.file}: a number was dropped: ${e.old.slice(0, 60)}`);
  text[e.file] = s.replace(e.old, () => e.new); ok++;
}
if (write && !bad) for (const [f, s] of Object.entries(text)) fs.writeFileSync(path.join(root, f), s);
console.log(`${write ? (bad ? 'NOT written' : 'written') : 'dry run'}: ${ok} ok, ${bad} refused, in ${Object.keys(text).length} files`);
process.exit(bad ? 1 : 0);
