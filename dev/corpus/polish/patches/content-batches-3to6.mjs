// Content batches 3–6, 14 Dec 2026 (Claude): merges (CT5), one title per lesson (CT11), closings, stock phrases
// and two question pages with something to play (CT6, CT7); Stand cards linked, sourced and given turns (CT9, MU5),
// terms of two sentences with sounds (CT8), and something to play in six long references (CT4).
// Replays every step in order against a checkout. Every ops index names a block of the build before any batch.
//   node dev/corpus/polish/patches/content-batches-3to6.mjs <checkout root>            dry run of every step
//   node dev/corpus/polish/patches/content-batches-3to6.mjs <checkout root> --write    edit sources (then build_node build)
//   node dev/corpus/polish/patches/content-batches-3to6.mjs <checkout root> --verify   after the build
// The tools run from inside <root>; the patches are read from this folder. Nothing here builds.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const root = path.resolve(process.argv[2] || '.');
const mode = process.argv.includes('--write') ? '--write' : process.argv.includes('--verify') ? '--verify' : '';
const P = (f) => path.join(here, f);
const run = (args, label) => {
  const out = execFileSync(process.execPath, args.filter(Boolean), { cwd: root, encoding: 'utf8' });
  console.log(`· ${label}: ${out.trim().split('\n').pop()}`);
};

// code: three small edits, each anchored once
const CODE = [
  ['dev/src/page/module/07-library-stand-practice.js', 'var qi = {\n  id: "library",',
    '/* merges v1 (14 Dec): retired readings and the section that took each one in (CT5, Owner K2) */\nvar IV_LIB_MOVED = {\n  "E30.strings.1": "E30?s=strings",\n  "E30.intonation.1": "E30?s=the-two-minute-check",\n};\nvar qi = {\n  id: "library",'],
  ['dev/src/page/module/07-library-stand-practice.js', '      o = document.getElementById("iv-main");\n    if (n && this.byId.has(n) && !this.byId.get(n).blocks && window.ivContentText) {',
    '      o = document.getElementById("iv-main");\n    // merges v1 (14 Dec): a retired reading\'s address, from a pin, a bookmark or an old link, opens the section that took it in\n    const moved = n && !this.byId.has(n) && IV_LIB_MOVED[n];\n    if (moved) {\n      location.replace("#/library/" + moved);\n      return;\n    }\n    if (n && this.byId.has(n) && !this.byId.get(n).blocks && window.ivContentText) {'],
  ['dev/src/page/module/07-library-stand-practice.js', '        song: "Learning songs",\n        study: "Study",',
    '        song: "Learning songs",\n        howto: `How-to \\xB7 ${t.topic}`,\n        study: "Study",'],
  ['dev/src/page/module/02-context-audio.js', '      let u = wa(e).concat(window.ivExtraFind ? window.ivExtraFind() : [], window.ivTermsFind ? window.ivTermsFind() : []);\n      for (let m of e.content?.readings ?? []) {',
    '      let u = wa(e).concat(window.ivExtraFind ? window.ivExtraFind() : [], window.ivTermsFind ? window.ivTermsFind() : []);\n      // titles v1 (14 Dec, Owner K4): one lesson keeps one title on every instrument, so a path lesson names its path\n      const inPath = new Map();\n      for (const p of e.content?.collections ?? []) if (p.kind === "path") for (const id of p.items || []) inPath.has(id) || inPath.set(id, p.title);\n      for (let m of e.content?.readings ?? []) {'],
  ['dev/src/page/module/02-context-audio.js', '          song: "Learning songs",\n          study: "Study",',
    '          song: "Learning songs",\n          howto: "How-to",\n          study: "Study",'],
  ['dev/src/page/module/02-context-audio.js', '          sub: `${h}${m.instrument === "ukulele" ? " \\xB7 ukulele" : ""} \\xB7 ${m.summary}`,',
    '          sub: `${inPath.get(m.id) || h + (m.instrument === "ukulele" ? " \\xB7 ukulele" : "")} \\xB7 ${m.summary}`,'],
];
// four released song pages are built from staged Markdown: their closing changes there too, or the next corpus build reverts it
const STAGED = ['B08S', 'B09S', 'u05S', 'u11S'];
const SUMMARY = ['dev/content/layers/content136.json',
  '"summary":"Only hard enough to stop the buzz, with the fingertip right behind the fret. Most players press about twice as hard as the note needs."',
  '"summary":"Only hard enough to stop the buzz, with the fingertip right behind the fret. Most players press harder than the note needs."'];

if (mode === '--verify') {
  run(['dev/corpus/polish/apply.mjs', P('content5-closers.json'), '--verify'], 'closings live');
  run(['dev/corpus/polish/apply.mjs', P('content5-phrases.json'), '--verify'], 'phrases live');
  run(['dev/corpus/polish/apply.mjs', P('content5-questions-text.json'), '--verify'], 'E28 text live');
  run(['dev/corpus/polish/ops.mjs', P('content5-questions-ops.json'), '--verify'], 'question tools live');
  run(['dev/corpus/polish/ops.mjs', P('content6-ct4-ops.json'), '--verify'], 'E06/E08 additions live');
  run(['dev/corpus/polish/ops.mjs', P('content6-ct4b-ops.json'), '--verify'], 'E01/E02/E04 additions live');
  const facts = JSON.parse(fs.readFileSync(path.join(root, 'facts.json'), 'utf8')).cards;
  const terms = JSON.parse(fs.readFileSync(path.join(root, 'terms.json'), 'utf8')).t;
  const noGo = facts.filter((c) => !c.go).length, one = Object.values(terms).filter((v) => ((v.s || '').match(/[.!?](\s|$)/g) || []).length <= 1).length;
  const unheard = ['bar', 'metre', 'ground', 'open-string', 'comping', 'fermata'].filter((k) => !terms[k].h);
  if (noGo || one || unheard.length) throw new Error(`stand cards without a go: ${noGo}; one-sentence terms: ${one}; unheard: ${unheard}`);
  console.log(`· stand and terms live: ${facts.length} cards all linked; no one-sentence term; sounds in place`);
  const c = JSON.parse(fs.readFileSync(path.join(root, 'content.json'), 'utf8'));
  const ids = new Set(c.readings.map((r) => r.id));
  if (ids.has('E30.strings.1') || ids.has('E30.intonation.1')) throw new Error('question pages still live');
  console.log('· merges live: both E30 question pages retired');
  process.exit(0);
}

// every anchor is checked before anything is written
const plan = CODE.map(([f, a, b]) => {
  const s = fs.readFileSync(path.join(root, f), 'utf8');
  if (s.split(a).length !== 2) throw new Error(`${f}: anchor not found once: ${a.slice(0, 50)}`);
  return [f, a, b];
});
const closers = JSON.parse(fs.readFileSync(P('content5-closers.json'), 'utf8'));
for (const id of STAGED) {
  const s = fs.readFileSync(path.join(root, 'dev/corpus/src/readings', id + '.md'), 'utf8');
  const e = closers.find((x) => x.id === id);
  if (s.split(e.old).length !== 2) throw new Error(`${id}.md: closing not found once`);
}
if (fs.readFileSync(path.join(root, SUMMARY[0]), 'utf8').split(SUMMARY[1]).length !== 2) throw new Error('E28.pressure.1 summary anchor');

const w = mode === '--write' ? '--write' : '';
run([P('content3-merges.mjs'), root, w], 'merges (E30, E16/E04, E05/LX-LENSES)');
run(['dev/corpus/polish/textpatch.mjs', P('content3-text.json'), w], 'intonation term');
run([P('content4-titles.mjs'), root, w], 'titles');
run([P('content4-howto.mjs'), root, w], 'how-tos');
run(['dev/corpus/polish/apply.mjs', P('content5-closers.json'), w], 'closings');
run(['dev/corpus/polish/apply.mjs', P('content5-phrases.json'), w], 'phrases');
run([P('content5-modes-note.mjs'), root, w], 'LX-MODES lab note');
run(['dev/corpus/polish/apply.mjs', P('content5-questions-text.json'), w], 'E28 text');
run(['dev/corpus/polish/ops.mjs', P('content5-questions-ops.json'), w], 'question tools');
// batch 6
run(['dev/corpus/polish/textpatch.mjs', P('content6-stand-text.json'), w], 'Stand corrections and turns');
run([P('content6-stand-go.mjs'), root, w], 'Stand go links');
run(['dev/corpus/polish/textpatch.mjs', P('content6-terms.json'), w], 'terms: second sentences');
run([P('content6-hear.mjs'), root, w], 'terms: sounds');
run(['dev/corpus/polish/ops.mjs', P('content6-ct4-ops.json'), w], 'E06, E08 additions');
run(['dev/corpus/polish/ops.mjs', P('content6-ct4b-ops.json'), w], 'E01, E02, E04 additions');
// ops.mjs inserts blocks as compact JSON; lay corpus.json out the way the corpus build writes it (indent 2, final newline),
// so the next corpus build changes nothing. Data only: the parse is the same before and after.
if (w) {
  const cp = path.join(root, 'dev/content/layers/corpus.json'), raw = fs.readFileSync(cp, 'utf8');
  const laid = JSON.stringify(JSON.parse(raw), null, 2) + '\n';
  if (laid !== raw) { fs.writeFileSync(cp, laid); console.log('· corpus.json laid out as the corpus build writes it'); }
}
if (w) {
  for (const [f, a, b] of plan) { const p = path.join(root, f); fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(a, b)); }
  for (const id of STAGED) {
    const p = path.join(root, 'dev/corpus/src/readings', id + '.md'), e = closers.find((x) => x.id === id);
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(e.old, e.new));
  }
  const sp = path.join(root, SUMMARY[0]);
  fs.writeFileSync(sp, fs.readFileSync(sp, 'utf8').replace(SUMMARY[1], SUMMARY[2]));
  console.log('· code (6 edits), staged closings (4), E28 summary: written. Next: node dev/tools/build_node.mjs build, then --verify.');
} else console.log('· code (6 edits), staged closings (4), E28 summary: anchors found once. Dry run only.');
