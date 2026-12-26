// Offline Windows check. Exercise the actual learner with Interval's own
// generated practice loops in a disposable directory outside the checkout.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { sketch } from '../../../../src/ensemble/sketch.mjs';
import { Song } from '../../../../src/ensemble/song.mjs';
import { toMidi } from '../../../../src/ensemble/midi.mjs';
import { pieces } from '../../../../ensemble/written/corpus.mjs';

const root = process.env.IV_WRITTEN;
assert(root && path.isAbsolute(root) && !fs.existsSync(root), 'Use a fresh IV_WRITTEN folder');
const dir = path.join(root, 'data-written/source/musics');
fs.mkdirSync(dir, { recursive: true });
const styles = ['lowriff', 'gallop', 'rock', 'funk', 'swing'];
for (let seed = 1; seed <= 300; seed++) {
  const [doc] = sketch('groove', { style: styles[seed % styles.length], seed });
  const song = new Song({ ...doc, blocks: 1, ending: false });
  // The default guitar MIDI channel is GM clean. Use Interval's distortion
  // channel for metal so the learner finds heavy riffs and can cast lowriff.
  const events = song.events();
  if (['lowriff', 'gallop'].includes(doc.style)) {
    for (const event of events) if (event.ch === 'gtr') event.ch = 'gtr3';
  }
  fs.writeFileSync(path.join(dir, 'd_' + seed + '.mid'), toMidi(song.score(), events));
}
assert.equal(pieces().length, 300, 'Stop before the learner could fetch anything');
