// A fair way to compare two or three renders of the same music.
//
//   node compare.mjs <folder>            hidden names, shuffled letters
//   node compare.mjs <folder> --named    names showing, for everyday listening
//
// The folder holds one subfolder per tune, and each subfolder two or three WAV files of the same performance:
//   my-test/classic-rock/old bass.wav
//   my-test/classic-rock/new bass.wav
// The page is written into the folder as compare.html.
import { randomInt } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { decodeWav, measure } from '../../tools/loudness.mjs';

const shuffle = list => { for (let i = list.length - 1; i > 0; i--) { const j = randomInt(i + 1); [list[i], list[j]] = [list[j], list[i]]; } return list; };

/** Seconds and loudness of a WAV. Loudness follows BS.1770, so a louder render gets no head start. */
export function hear(file) {
  const { channels, rate } = decodeWav(readFileSync(file));
  const m = measure(channels, rate);
  if (m.integratedLUFS == null) throw Error(`${basename(file)} is silent`);
  return { seconds: m.frames / rate, lufs: m.integratedLUFS };
}

/**
 * rounds: [{ title, about, sections?, versions: [{ who, note?, src, seconds, lufs, at? }] }]
 * `at` lists when each bar starts. Give it when versions breathe differently. Without it they share one clock.
 */
export function writePage(file, rounds, { named = false, question } = {}) {
  const ready = rounds.map(({ title, about = '', sections, versions }) => {
    if (versions.length < 2 || versions.length > 3) throw RangeError(`${title} needs two or three versions, and has ${versions.length}`);
    const quietest = Math.min(...versions.map(v => v.lufs)), steps = sections?.length ?? 24;
    const shortest = Math.min(...versions.map(v => v.seconds));
    const list = versions.map(({ who, note, src, lufs, at }) => ({ who, note, src, volume: +(10 ** ((quietest - lufs) / 20)).toFixed(4), at: at ?? Array.from({ length: steps }, (_, k) => +(shortest * k / steps).toFixed(3)) }));
    return { title, about, sections: sections ?? Array(steps).fill(''), versions: named ? list : shuffle(list) };
  });
  const page = readFileSync(new URL('page.html', import.meta.url), 'utf8')
    .replace('/*ROUNDS*/[]', () => JSON.stringify(ready).replaceAll('<', '\\u003c'))
    .replace('/*NAMED*/false', String(named))
    .replace('/*QUESTION*/""', () => JSON.stringify(question ?? '').replaceAll('<', '\\u003c'));
  writeFileSync(file, page);
  return file;
}

export function fromFolder(folder, options) {
  const rounds = [];
  for (const d of readdirSync(folder, { withFileTypes: true }).filter(d => d.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const files = readdirSync(join(folder, d.name)).filter(f => /\.wav$/i.test(f)).sort();
    if (!files.length) continue;
    const versions = files.map(f => ({ who: f.replace(/\.wav$/i, ''), src: `${encodeURIComponent(d.name)}/${encodeURIComponent(f)}`, ...hear(join(folder, d.name, f)) }));
    const [shortest, longest] = [Math.min(...versions.map(v => v.seconds)), Math.max(...versions.map(v => v.seconds))];
    // A switch in the middle of a bar only makes sense when both versions are in the same bar.
    if (longest - shortest > .5) throw Error(`${d.name}: the versions are ${shortest.toFixed(1)} and ${longest.toFixed(1)} seconds long. Render the same bars at the same tempo`);
    rounds.push({ title: d.name.replace(/[-_]+/g, ' ').replace(/^./, c => c.toUpperCase()), versions });
  }
  if (!rounds.length) throw Error('No subfolders with WAV files in ' + folder);
  return writePage(join(folder, 'compare.html'), rounds, options);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), named = args.includes('--named'), folder = args.find(a => !a.startsWith('--'));
  try {
    if (!folder) throw Error('Give a folder: node compare.mjs <folder>');
    console.log(fromFolder(resolve(folder), { named }));
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
