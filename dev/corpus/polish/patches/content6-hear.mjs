// Content batch 6 (CT8), 14 Dec 2026: a sound on every term that names one the band's voice can play.
//   node dev/corpus/polish/patches/content6-hear.mjs <checkout root> [--write]
// Inserts a hear line (and hear[instrument] lines where a card names strings) before the entry's first
// read/see/practice/s line, so the house order holds. Refuses a term that already has a hear line.
// Not voiced: techniques whose sound is touch, loudness or a bend (the synth has none of those), neck parts,
// notation, learning methods and form sections longer than a card.
import fs from 'node:fs';
import path from 'node:path';

const C = 'C3+E3+G3', F = 'F3+A3+C4', G = 'G2+B2+D3';
const HEAR = {
  // rhythm
  bar: `@100 C3+E3+G3+C4 c c c F3+A3+C4 c c c G2+B2+D3+G3 c c c C3+E3+G3+C4:2`,
  downbeat: `@100 C3+C c c c C3+C c c c C3+C c c c`,
  metre: `@132 C:0.5 c:0.5 C:0.5 c:0.5 C:0.5 c:0.5 C:0.5 c:0.5 C:0.5 c:0.5 C:0.5 c:0.5 | C:0.5 c:0.5 c:0.5 C:0.5 c:0.5 c:0.5 C:0.5 c:0.5 c:0.5 C:0.5 c:0.5 c:0.5`,
  tie: `@90 G4 G4 G4 G4 | G4 G4:2 G4`,
  rest: `@90 C4+c E4+c G4+c c C4+c E4+c G4+c c`,
  anticipation: `@100 ${C} c c c ${F} c c c | ${C} c c c:0.5 ${F}:1.5 c c c`,
  accent: `@100 C:0.5 c:0.5 c:0.5 C:0.5 c:0.5 c:0.5 C:0.5 c:0.5 C:0.5 c:0.5 c:0.5 C:0.5 c:0.5 c:0.5 C:0.5 c:0.5`,
  groove: `@96 k+h+E2:0.5 h:0.5 s+h:0.5 h+E2:0.5 k+h+G2:0.5 k+h+A2:0.5 s+h:0.5 h:0.5 k+h+E2:0.5 h:0.5 s+h:0.5 h+E2:0.5 k+h+G2:0.5 k+h+A2:0.5 s+h:0.5 h:0.5`,
  'harmonic-rhythm': `@120 ${C}:4 ${F}:4 | ${C}:2 ${F}:2 ${G}:2 ${C}:2`,
  // harmony
  'roman-numerals': `C3+E3+G3 A2+C3+E3 F2+A2+C3 G2+B2+D3 | D3+F#3+A3 B2+D3+F#3 G2+B2+D3 A2+C#3+E3`,
  nashville: `G2+B2+D3 C3+E3+G3 D3+F#3+A3 G2+B2+D3 | A2+C#3+E3 D3+F#3+A3 E3+G#3+B3 A2+C#3+E3`,
  'common-tone': `C4+E4+G4:2 C4+E4+A4:2 C4+E4+G4:2 C4+E4+A4:2`,
  ostinato: `@112 A2+A3:0.5 C4:0.5 E4:0.5 C4:0.5 F2+A3:0.5 C4:0.5 E4:0.5 C4:0.5 A2+A3:0.5 C4:0.5 E4:0.5 C4:0.5 F2+A3:0.5 C4:0.5 E4:0.5 C4:0.5`,
  ground: `D3+F3+A3 A2+C#3+E3 D3+F3+A3 C3+E3+G3 F2+A2+C3+F3 C3+E3+G3 D3+F3+A3 A2+C#3+E3 | D3+F3+A3 A2+C#3+E3 D3+F3+A3 C3+E3+G3 F2+A2+C3+F3 C3+E3+G3 D3+F3+A3 A2+C#3+E3`,
  // melody
  melody: `@100 E4 G4 A4 G4 E4 D4 C4:2`,
  phrase: `@100 C4 D4 E4 G4 A4:2 G4:2 | A4 G4 E4 D4 C4:4`,
  'call-and-response': `@110 E4:0.5 G4:0.5 A4 G4:2 | G3:0.5 E3:0.5 D3 C3:2`,
  'target-note': `@100 C3+G3+C4:0.5 D4:0.5 E4:0.5 G4:0.5 F3+C4+A4:2`,
  lick: `@100 A4:0.5 C5:0.5 A4:0.5 G4:0.5 E4:0.5 G4:0.5 A4`,
  riff: `@120 E2:0.5 E2:0.5 G2:0.5 E2:0.5 A2:0.5 E2:0.5 G2:0.5 F#2:0.5 E2:0.5 E2:0.5 G2:0.5 E2:0.5 A2:0.5 E2:0.5 B2:0.5 A2:0.5`,
  'chord-melody': `C3+G3+E4 G2+B3+D4 A2+E3+C4 F2+C3+A3 G2+D3+B3 C3+G3+C4:2`,
  // chords, scales, keys
  'chord-tone': `@100 C4 D4 C3+G3+E4:2 | C4 D4 C3+G3+F4:2`,
  'parent-scale': `C3+C4 D4 E4 F4 G4 A4 B4 C5 | D3+D4 E4 F4 G4 A4 B4 C5 D5`,
  key: `G3 A3 B3 C4 D4 E4 F#4 G4 | G2+B2+D3+G3:2`,
  'circle-of-fifths': `E3+G#3+B3 A2+C#3+E3 D3+F#3+A3 G2+B2+D3 C3+E3+G3:2`,
  // pitch and neck
  natural: `F#4 F4:2`,
  accidental: `D4 E4 F#4 G4 | D4 E4 F4 G4`,
  'octave-number': `E2 | E3 | E4`,
  'open-string': `E2 A2 D3 G3 B3 E4`,
  'b-string-shift': `E2+A2 A2+D3 D3+G3 G3+B3 B3+E4`,
  // form
  comping: `@120 .:0.5 D3+F3+A3+C4:0.5 .:1.5 D3+F3+A3+C4:0.5 .:1 .:0.5 G2+F3+B3+D4:0.5 .:1 G2+F3+B3+D4:0.5 .:1.5 C3+E3+G3+B3:2`,
  fermata: `@100 C4 E4 G4 E4 C4:2 | C4 E4 G4:5 E4 C4:2`,
};
// a card that names an instrument's strings plays that instrument's strings
const PER = {
  'octave-number': { bass: 'E2 | E3 | E4' },
  'open-string': { bass: 'E1 A1 D2 G2', ukulele: 'G4 C4 E4 A4', banjo: 'G4 D3 G3 B3 D4' },
};

export { HEAR, PER };
if (process.argv[1] && /content6-hear\.mjs$/.test(process.argv[1])) {
const root = process.argv[2], write = process.argv.includes('--write');
const dir = path.join(root, 'dev/content/terms');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.txt')).map((f) => path.join(dir, f));
const texts = Object.fromEntries(files.map((f) => [f, fs.readFileSync(f, 'utf8')]));
const problems = [];
let done = 0;
for (const [k, h] of Object.entries(HEAR)) {
  const f = files.find((x) => new RegExp(`^@ ${k.replace(/[-]/g, '\\-')} \\|`, 'm').test(texts[x]));
  if (!f) { problems.push(`${k}: no entry`); continue; }
  const nl = texts[f].includes('\r\n') ? '\r\n' : '\n';
  const lines = texts[f].split(nl);
  const at = lines.findIndex((l) => l.startsWith(`@ ${k} |`));
  let end = at + 1; while (end < lines.length && lines[end].trim() !== '' && !lines[end].startsWith('@ ')) end++;
  const entry = lines.slice(at, end);
  if (entry.some((l) => /^hear(\[|:)/.test(l))) { problems.push(`${k}: already has a hear line`); continue; }
  const ins = entry.findIndex((l) => /^(read|see|practice|s):/.test(l));
  if (ins < 0) { problems.push(`${k}: no read/see/practice/s line`); continue; }
  const add = [`hear: ${h}`, ...Object.entries(PER[k] || {}).map(([fam, v]) => `hear[${fam}]: ${v}`)];
  lines.splice(at + ins, 0, ...add);
  texts[f] = lines.join(nl);
  done++;
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
if (write) for (const f of files) fs.writeFileSync(f, texts[f]);
console.log(`${write ? 'written' : 'dry run'}: ${done} terms gain a sound`);
}
