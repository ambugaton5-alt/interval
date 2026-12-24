// Add new fields to term cards in dev/content/terms/*.txt, as text, without touching existing lines.
//   node dev/corpus/polish/termadd.mjs <adds.json> [--write]
// adds.json: [{ "term": "pitch", "field": "hear", "value": "A4", "why": "", "check": "how it was verified" }]
// field: hear | see | practice | x, optionally with a family: x[guitar], x[bass], x[ukulele], x[banjo], hear[bass] ...
// Refuses: unknown term, a field (with that family) the card already has, a bad hear token, a link that is not
// "label | #/route" or an action already used in the term files, a route whose path is not already used somewhere
// in the built app content, an x that names strings or frets without a family when the card is not guitar-only.
// The term compiler runs in the build and has the last word.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../..');
const dir = path.join(root, 'dev/content/terms');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.txt'));
const text = Object.fromEntries(files.map((f) => [f, fs.readFileSync(path.join(dir, f), 'utf8')]));
const ORDER = ['aka', 'rel', 'needs', 'only', 'skipin', 'hear', 'read', 'see', 'practice', 'jam', 's', 'x'];
const NOTE = /^[A-G](#|b)?-?\d$/;
const DRUMS = new Set([...'kshcC']); // the compiler's TERM_DRUMS

// routes the app already uses anywhere (terms, readings, Stand cards): only these paths may be linked
const known = new Set();
const harvest = (s) => { for (const m of s.matchAll(/#\/[a-z0-9-]+(\/[A-Za-z0-9:_-]+)?/g)) known.add(m[0]); };
for (const f of files) harvest(text[f]);
for (const f of ['content-text.json', 'facts.json']) harvest(fs.readFileSync(path.join(root, f), 'utf8').replace(/\\\//g, '/'));
const actions = new Set(); for (const f of files) for (const m of text[f].matchAll(/\|\s*(action:[a-z]+)/g)) actions.add(m[1]);
const drumWords = new Set();

const adds = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const write = process.argv.includes('--write');
let ok = 0, bad = 0;
for (const a of adds) {
  const no = (m) => { bad++; console.log(`REFUSED ${a.term} ${a.field}: ${m}`); };
  const m = /^(hear|see|practice|jam|x)(\[(guitar|bass|ukulele|banjo)\])?$/.exec(a.field || '');
  if (!m) { no('field not allowed'); continue; }
  const key = m[1];
  const f = files.find((f) => new RegExp(`^@ ${a.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\|`, 'm').test(text[f]));
  if (!f) { no('no such term'); continue; }
  const s = text[f];
  const start = s.search(new RegExp(`^@ ${a.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\|`, 'm'));
  let end = s.indexOf('\n\n', start); if (end < 0) end = s.length;
  const lines = s.slice(start, end).split('\n');
  if (lines.some((l) => l.startsWith(a.field + ':'))) { no('card already has this field'); continue; }
  const v = String(a.value || '').trim();
  if (!v || /\n/.test(v)) { no('empty or multi-line value'); continue; }
  if (key === 'hear') {
    let toks = v.split(/\s+/); if (/^@\d{2,3}$/.test(toks[0])) toks = toks.slice(1);
    const badTok = toks.find((t) => t !== '|' && t !== '.' && (t.split(':')[1] !== undefined && !/^\d*\.?\d+$/.test(t.split(':')[1]) || t.split(':')[0].split('+').some((p) => !NOTE.test(p) && !DRUMS.has(p) && !drumWords.has(p) && p !== '.')));
    if (badTok) { no(`bad hear token ${badTok}`); continue; }
  }
  if (key === 'see' || key === 'practice' || key === 'jam') {
    const parts = v.split('|').map((x) => x.trim());
    if (parts.length < 2 || !parts[0]) { no('link needs "label | target"'); continue; }
    const href = parts[1];
    if (href.startsWith('action:')) { if (!actions.has(href)) { no(`unknown action ${href}`); continue; } }
    else { const p = (href.match(/^#\/[a-z0-9-]+(\/[A-Za-z0-9:_-]+)?/) || [])[0]; if (!p || !known.has(p)) { no(`route not used anywhere in the app: ${href}`); continue; } }
  }
  if (key === 'x' || key === 's') {
    if (/\b(let[’']s|great job|magic|journey|unlock|dive|secret|superpower|practis|you[’']ll feel)\b/i.test(v)) { no('voice word'); continue; }
    if (/—/.test(v)) { no('em dash'); continue; }
    if (/\b(C|D|E|F|G|A|B)#|\b[A-G]b\b/.test(v)) { no('write ♯ ♭ in prose'); continue; }
    if (key === 'x' && !m[3] && /\b(string|fret)s? \d/.test(v) && !lines.some((l) => /^x\[/.test(l)) && !a.allInstruments) { no('x names strings or frets: give it a family, or set allInstruments with a reason'); continue; }
  }
  // insert after the last line whose key sorts at or before this one
  const rank = (l) => ORDER.indexOf((l.match(/^([a-z]+)/) || [])[1]);
  const mine = ORDER.indexOf(key);
  let at = 0; for (let i = 1; i < lines.length; i++) { const r = rank(lines[i]); if (r >= 0 && r <= mine) at = i; }
  if (m[3]) { for (let i = at + 1; i < lines.length; i++) if (lines[i].startsWith(key + '[')) at = i; }
  lines.splice(at + 1, 0, `${a.field}: ${v}`);
  text[f] = s.slice(0, start) + lines.join('\n') + s.slice(end);
  ok++;
}
if (write && !bad) for (const f of files) fs.writeFileSync(path.join(dir, f), text[f]);
console.log(`${write ? (bad ? 'NOT written' : 'written') : 'dry run'}: ${ok} ok, ${bad} refused`);
process.exit(bad ? 1 : 0);
