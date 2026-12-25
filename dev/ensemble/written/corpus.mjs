// Every score for a whole band that this machine has: where it is, what kind of music it is, who wrote it, and which players are singers.
// The scores stay outside every repository. Fetch them with: node dev/ensemble/sounds/fetch.mjs --only data-bands,data-written
import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from '../sounds/fetch.mjs';
const IN = process.env.IV_WRITTEN || ROOT, R = path.join(IN, 'data-bands/source'), D = path.join(R, '01_annotations_preprocessed'), F = path.join(IN, 'data-written/source');
const table = f => fs.readFileSync(f, 'utf8').trim().split('\n').slice(1).map(l => l.split(';'));
const RWC = 'RWC Music Database (AIST), CC BY-NC 4.0', FREE = 'Freedoom, BSD 3-Clause';
/** Not band music, or music whose scale has nothing to do with a guitar neck in equal temperament. */
const LEAVE = /Baroque|Classical|Romantic|Modern$|Brass Band|Indian|Court|Min'you|Cappella|Techno|Canzone|Chanson|Tango|Enka|African/;

export function pieces() {
  const out = [];
  if (fs.existsSync(D)) {
    const meta = Object.fromEntries(table(path.join(R, 'metadata.csv')).map(r => [r[0], r])), sung = {}; for (const [id, , name] of table(path.join(D, 'MIDI_aligned/metadata_mapping_vocals.csv'))) (sung[id] ||= []).push(name.trim());
    for (const set of ['G', 'J', 'P', 'R']) for (const f of fs.readdirSync(path.join(D, 'MIDI_aligned', 'RWC-' + set)).filter(f => f.endsWith('.mid')).sort()) {
      const id = f.slice(0, -4), m = meta[id.slice(0, 8)] || [], genre = m[16] || '', beats = path.join(D, 'beats', 'RWC-' + set, id + '.csv'); if (LEAVE.test(genre) || LEAVE.test(m[15] || '')) continue;
      out.push({ id: id.slice(4), file: path.join(D, 'MIDI_aligned', 'RWC-' + set, f), beats: fs.existsSync(beats) ? beats : null, genre, title: (m[5] || '').replace(/^"+|"+$/g, ''), credit: RWC, singers: sung[id] || [] });
    }
  }
  const M = path.join(F, 'musics'); if (fs.existsSync(M)) for (const f of fs.readdirSync(M).filter(f => /^d_.*\.mid$/.test(f)).sort()) out.push({ id: f.slice(2, -4), file: path.join(M, f), beats: null, genre: 'Freedoom', title: '', credit: FREE, singers: [] });
  return out;
}
