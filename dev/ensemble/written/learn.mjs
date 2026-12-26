// Everything the band learns from people, start to finish. It takes a few minutes, and nothing leaves this computer.
//   node dev/ensemble/written/learn.mjs           fetches the scores if they aren't here (private copies, not to be passed on), learns, and writes the band's book, then the soloist's
//   node dev/ensemble/written/learn.mjs --exam    learns from nine pieces in ten and is asked about the tenth. Writes nothing
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { pieces } from './corpus.mjs'; import { readBand } from './read.mjs'; import { scenesOf } from './lessons.mjs'; import { train, fit } from './train.mjs'; import { pairs, teach, couples, rank } from './listen.mjs'; import { choices } from './timing.mjs'; import { layouts } from '../../src/ensemble/people/invent.mjs'; import { MOVES } from '../../src/ensemble/people/time.mjs'; import { Taste } from '../../src/ensemble/people/taste.mjs'; import { pack } from '../../src/ensemble/people/book.mjs'; import { BOOK } from './home.mjs'; import { bandSongs } from './songs.mjs';
export const PLAYERS = ['riff', 'bass', 'line', 'tune'];
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
/** Short scenes from every score that is here. */
export function scenes(say = () => {}) { const out = []; let n = 0, bad = 0; for (const p of pieces()) { try { out.push(...scenesOf(readBand(p))); n++; } catch (e) { bad++; say(`  ${p.id} can’t be read: ${e.message.slice(0, 80)}`); } } say(`${out.length} scenes from ${n} pieces${bad ? `, ${bad} unread` : ''}`); return out; }
export function learn(S, { exam = false, say = () => {} } = {}) {
  const tenth = exam ? f => hash(f) % 10 === 0 : null, fifth = exam ? f => hash(f) % 5 === 0 : null, tastes = {}, judges = {};
  for (const w of PLAYERS) { tastes[w] = train(S, w, { epochs: 4, h: 24, hold: tenth, say: exam ? say : () => {} }); say(`${w}: ${tastes[w].notes} choices learned`); }
  for (const w of PLAYERS) { const m = teach(pairs(S, w, new Taste(tastes[w]), { most: 1500 }), { hold: fifth }); if (exam) say(`${w}: a judge tells its phrases from people’s ${(m.auc * 100).toFixed(0)} times in 100, where 50 is a guess`); delete m.auc; delete m.fit; judges[w] = m; }
  const match = rank(couples(S, { most: 40000, bad: 4 }), { hold: fifth }); if (exam) for (const [k, [a, n]] of Object.entries(match.right).sort((p, q) => q[1][1] - p[1][1]).slice(0, 12)) say(`${k} the real partner is picked over a stranger ${(a * 100).toFixed(0)} times in 100 (${n} tries)`); delete match.right;
  const times = {}; for (const v of Object.keys(MOVES)) { times[v] = fit(choices(S, v), { role: v, h: 12, epochs: 2, hold: tenth, say: exam ? say : () => {} }); say(`${v}: ${times[v].notes} places learned`); } return { scenes: S, tastes, judges, match, times, forms: layouts(S) };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (pieces().length < 300) { console.log('Fetching the scores first.'); spawnSync(process.execPath, [fileURLToPath(new URL('../sounds/fetch.mjs', import.meta.url)), '--only', 'data-bands,data-written'], { stdio: 'inherit' }); }
  const exam = process.argv.includes('--exam'), t = Date.now(), S = scenes(console.log); if (!S.length) { console.log('There are no scores here, so there is nothing to learn from.'); process.exit(1); }
  const x = learn(S, { exam, say: console.log }); if (!exam) x.scenes = [...S, ...bandSongs({ say: console.log })]; if (!exam) { fs.mkdirSync(path.dirname(BOOK), { recursive: true }); fs.writeFileSync(BOOK, pack(x)); console.log(`The band’s book is at ${BOOK} (${(fs.statSync(BOOK).size / 1e6).toFixed(1)} MB), after ${((Date.now() - t) / 1000).toFixed(0)} seconds.`); }
  if (!exam) try { await (await import('../solos/learn.mjs')).main(); } catch (e) { console.log(`The soloist learned nothing new: ${e.message}`); }
}
