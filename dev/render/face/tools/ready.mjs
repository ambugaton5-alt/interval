// Everything this PC needs before the first evening with the page, in one go. It is safe to run again: what is there already is left alone.
//   node dev/render/face/tools/ready.mjs [--again]     --again teaches the band from the start, even if it has its book
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { BOOK, readBook } from '../../../ensemble/written/home.mjs';
const ROOT = path.resolve(import.meta.dirname, '../../../..'), run = (...a) => spawnSync(process.execPath, a, { cwd: ROOT, stdio: 'inherit' }).status === 0, says = [], step = (n, t) => console.log(`\n${n} of 3 - ${t}`);
step(1, 'The recordings'); says.push([run('dev/ensemble/decode.mjs'), 'The recordings are ready', 'Some recordings could not be prepared. The page still opens, but saved tracks may fail']);
step(2, 'What the band learned from people'); const again = process.argv.includes('--again'); let book = !again && await readBook();
const driveMissing = process.platform === 'win32' && !fs.existsSync(path.parse(path.resolve(BOOK)).root);
if (driveMissing) console.log('Connect the G: drive and run Get ready again to teach the band.');
else if (book) console.log(`It has its book: ${BOOK}`); else { console.log('Learning from the scores. Any missing set will be fetched first.'); run('dev/ensemble/written/learn.mjs'); book = fs.existsSync(BOOK) && await readBook(); }
says.push([book, 'Metal and prog are played by the new band', 'The new band has no book, so metal and prog are still played by the old one. It needs the internet and Git once, and the G: drive']);
step(3, 'Can this PC keep up?'); says.push([run('dev/ensemble/live/check.mjs'), 'The band was tried in five styles. If a line above says a style is too much, tell me which', 'The band could not be tried']);
console.log('\n----------------------------------------'); for (const [ok, yes, no] of says) console.log(`${ok ? 'Ready ' : 'NOT YET'}  ${ok ? yes : no}.`); console.log(says.every(x => x[0]) ? '\nClose this and open "One neck".' : '\nYou can open "One neck" all the same. Copy what this window says and send it to me.');
