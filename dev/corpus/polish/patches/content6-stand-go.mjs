// Content batch 6 (CT9), 14 Dec 2026: every Stand card leads somewhere. Adds a go link to the 40 cards without one.
//   node dev/corpus/polish/patches/content6-stand-go.mjs <checkout root> [--write]
// Also moves the R() helper up beside T, P and FB: three of these cards sit above where it was defined,
// which the Node builder ignores but the Python CI copy (python3 facts.py.txt) would not.
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2], write = process.argv.includes('--write');
const file = path.join(root, 'dev/content/facts/facts.py.txt');
const KNOBS = '#/library/E30?s=what-the-knobs-do';
const GO = {
  'tuning-fork': '("Open the tuner", "run:tuner")',
  'seventh-harmonic': 'T("natural-harmonic", "Natural harmonics")',
  'cents': '("Open the tuner", "run:tuner")',
  'scales-2048': 'P("build", "Formula Builder")',
  'mayfield': 'T("open-tuning", "Open tunings")',
  'frying-pan': 'T("timbre", "Timbre")',
  'broadcaster': `("Read: what the knobs do", "${KNOBS}")`,
  'leo-fender': '("Read: keeping it well", "#/library/E30?s=keeping-it-well")',
  'humbucker': `("Read: what the knobs do", "${KNOBS}")`,
  'you-really-got-me': 'T("power-chord", "Power chords")',
  'fuzz-tone': `("Read: why distortion punishes chords", "${KNOBS}")`,
  'wah': 'T("overtone", "Overtones")',
  'django': 'T("fretting-hand", "The fretting hand")',
  'iommi': 'T("string-gauge", "String gauge")',
  'lucille': 'T("vibrato", "Vibrato")',
  'robert-johnson': 'R("E27", "Read: the blues")',
  'charlie-christian': 'R("E29", "Read: playing over changes")',
  'rosetta': 'T("call-and-response", "Call and response")',
  'wes-thumb': 'T("octave-shape", "Octave shapes")',
  'voyager': 'T("double-stop", "Double stops")',
  'nylon': '("Read: strings", "#/library/E30?s=strings")',
  'dreadnought': 'T("timbre", "Timbre")',
  'torres': 'T("free-stroke", "Free stroke and rest stroke")',
  'b-bender': 'T("bend", "Bends")',
  'ebow': 'T("drone", "Drones")',
  'eno-ambient': 'R("E22", "Read: pedal points and drones")',
  'p-bass': 'T("fret", "Frets")',
  'jamerson': 'T("approach-note", "Approach notes")',
  'larry-graham': 'T("backbeat", "The backbeat")',
  'jaco': 'T("slide", "Slides")',
  'carol-kaye': 'R("E17", "Read: playing in an ensemble")',
  'upright-fourths': 'T("perfect-fourth", "Perfect fourths")',
  'low-b': 'T("extended-range", "Extended range")',
  'uke-arrival': '("Read: one neck, several instruments", "#/library/E35?s=ukulele")',
  'jumping-flea': '("Play Aloha ʻOe, by his sister", "#/library/u11S")',
  'iz': 'T("strumming-pattern", "Strumming patterns")',
  'banjo-africa': 'T("fifth-string", "The short fifth string")',
  'banjo-drum': 'T("roll", "Rolls")',
  'slow': 'T("metronome", "The metronome")',
  'master-csharp': 'R("HX-TUNINGS", "Read: low tunings")',
};
const R_DEF = 'R = lambda rid, label: (label, f"#/library/{rid}")';
const FB_DEF = 'FB = lambda view, label: (label, f"#/fretboard/{view}")';

let s = fs.readFileSync(file, 'utf8');
const nl = s.includes('\r\n') ? '\r\n' : '\n';
let lines = s.split(nl);
const problems = [];
// R(): defined once, after FB
const rAt = lines.indexOf(R_DEF), fbAt = lines.indexOf(FB_DEF);
if (rAt < 0 || fbAt < 0 || lines.filter((l) => l === R_DEF).length !== 1) problems.push('R or FB definition not found once');
else if (rAt > fbAt + 1) { lines.splice(rAt, 1); lines.splice(fbAt + 1, 0, R_DEF); }
let done = 0;
for (const [id, go] of Object.entries(GO)) {
  const i = lines.findIndex((l) => l.startsWith(`F("${id}", `));
  if (i < 0) { problems.push(`${id}: no card`); continue; }
  const l = lines[i];
  // a card without a go ends with its tags string: F("id", "kind", "text", "tags")
  const m = /^F\(("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*")\)$/.exec(l);
  if (!m) { problems.push(`${id}: already has a go, or the line does not parse`); continue; }
  lines[i] = l.slice(0, -1) + ', ' + go + ')';
  done++;
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
if (write) fs.writeFileSync(file, lines.join(nl));
console.log(`${write ? 'written' : 'dry run'}: ${done} go links; R() defined beside FB`);
