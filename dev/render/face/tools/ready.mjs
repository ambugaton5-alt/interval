// node dev/render/face/tools/ready.mjs [--again]   --again teaches the band from the start
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { BOOK, readBook } from '../../../ensemble/written/home.mjs';

// A small Windows console can discard its first lines. Leave the headings,
// five results and next step together. Show diagnostics on failure.
const root = path.resolve(import.meta.dirname, '../../../..');
function run(script) {
  const r = spawnSync(process.execPath, ['dev/ensemble/' + script], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) {
    console.error(r.error?.message || r.stderr?.trim() || r.stdout?.trim().split(/\r?\n/).slice(-2).join('\n') || 'This step stopped.');
    return null;
  }
  return r.stdout.trim().split(/\r?\n/);
}
console.log('1 of 3 - Preparing the recordings in Chrome');
const files = run('decode.mjs');
if (files) console.log(files.at(-1));

console.log('2 of 3 - The band\'s book');
const drive = path.parse(path.resolve(BOOK)).root;
let book = !process.argv.includes('--again') && await readBook();
if (book) console.log('It has its book.');
else if (process.platform === 'win32' && !fs.existsSync(drive)) {
  console.log('Connect the ' + drive.slice(0, 2) + ' drive and run Get ready again to teach the band.');
} else {
  console.log('Learning from the scores. Missing sets need Git and internet access.');
  const result = run('written/learn.mjs');
  book = !!result && await readBook();
  if (book) console.log('The book is ready.');
}
console.log('3 of 3 - Trying five styles');
const results = run('live/check.mjs');
if (results) for (const line of results) {
  console.log(line.replace(/ Share of one core each: .+?\. (Room to spare\.|Close\.|Too heavy for this computer\.)$/, ' $1'));
}
console.log('----------------------------------------');
console.log(files ? 'Ready    The recordings are ready.' : 'NOT YET  Some recordings could not be prepared. Saved tracks may fail.');
console.log(book ? 'Ready    Metal and prog are played by the new band.' : 'NOT YET  No book. Metal and prog are played the old way.');
console.log(results ? 'Ready    The band was tried in five styles.' : 'NOT YET  The band could not be tried.');
console.log(files && book && results ? 'Close this and open "One neck".' : 'You can open "One neck" all the same. Copy this window for help.');
