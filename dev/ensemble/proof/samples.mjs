// Finished tracks from the engine as it stands, first seed, nothing swapped. Compares the notes with the listening page's.
//   node dev/ensemble/proof/samples.mjs shuffle,neosoul
import fs from 'node:fs'; import path from 'node:path'; process.env.IV_AMPS ??= 'full';
const { Song } = await import('../../src/ensemble/song.mjs'), { drummers } = await import('../try-band.mjs'), { exportSong } = await import('../export.mjs'), { EVAL, SEEDS } = await import('./charts.mjs');
const OUT = 'dev/ensemble/out/samples'; fs.mkdirSync(OUT, { recursive: true });
for (const id of process.argv[2].split(',')) {
  const d = EVAL.find(e => e.style === id), old = JSON.parse(fs.readFileSync(`dev/ensemble/out/listen/A/${id}.json`))[0], t0 = Date.now();
  const r = await exportSong(new Song({ ...d, seed: SEEDS[0], title: old.title }, { drummers }), OUT, { name: id, what: ['track', 'score'] });
  const files = fs.readdirSync(OUT).filter(f => f.startsWith(id + '.') && f.endsWith('.json')), same = files.map(f => [f, fs.existsSync('dev/ensemble/out/listen/A/' + f) && fs.readFileSync(path.join(OUT, f), 'utf8') === fs.readFileSync('dev/ensemble/out/listen/A/' + f, 'utf8')]);
  const L = r.loud || r.ears; console.log(id, old.title, L.lufs, 'LUFS', L.peak, 'dBTP late', r.late, JSON.stringify(same), ((Date.now() - t0) / 1000).toFixed(0) + ' s');
}
