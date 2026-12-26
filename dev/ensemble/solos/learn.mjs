// Everything the soloist learns from people, start to finish. Nothing leaves this computer. It takes about two minutes, and also runs at the end of dev/ensemble/written/learn.mjs.
//   node dev/ensemble/solos/learn.mjs
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { horns, guitarists, leads, HORNS, GUITARS } from './voices.mjs'; import { lesson, noTwins } from './stretches.mjs'; import { learnTaste, EARS } from './taste.mjs'; import { SOLOS } from '../written/home.mjs'; import { HEARD, nameOf } from '../../src/ensemble/leads/pick.mjs'; import { pack } from '../../src/ensemble/leads/book.mjs';
/** Every solo that some style listens to, cut where its player breathed. */
export async function lessons(say = () => {}) {
  const wanted = new Set(Object.values(HEARD).flatMap(o => Object.keys(o))), H = await horns(), G = guitarists(), L = noTwins(leads({ say })), all = [...H, ...G, ...L].filter(s => wanted.has(nameOf(s))).map(lesson).filter(s => s.stretches.length); say(`${all.length} solos and lead parts, ${all.reduce((a, s) => a + s.n.length, 0)} notes: ${H.length} by horn players, ${G.length} by six guitarists, the rest from band scores`); return all;
}
export async function main(say = console.log) {
  const t = Date.now(), need = [[HORNS, 'data-solos'], [GUITARS, 'data-guitar']].filter(([f]) => !fs.existsSync(f)).map(x => x[1]); if (need.length) { say('Fetching the solos first.'); spawnSync(process.execPath, [fileURLToPath(new URL('../sounds/fetch.mjs', import.meta.url)), '--only', need.join()], { stdio: 'inherit' }); }
  const solos = await lessons(say); if (!solos.length) { say('There are no solos here, so there is nothing to learn from.'); return false; } const ears = {}; for (const e of Object.keys(EARS)) { const T = learnTaste(solos, e); say(`${{ horn: 'horn players', loud: 'lead guitarists in front of a band', hand: 'guitarists on their own' }[e]}: ${T.notes} choices learned`); delete T.role; ears[e] = T; }
  fs.mkdirSync(path.dirname(SOLOS), { recursive: true }); fs.writeFileSync(SOLOS, pack({ solos, ears })); say(`The soloist’s book is at ${SOLOS} (${(fs.statSync(SOLOS).size / 1e6).toFixed(1)} MB), after ${((Date.now() - t) / 1000).toFixed(0)} seconds.`); return true;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(await main() ? 0 : 1);
