// Prints the band's electric guitars dry, and the rest of the band without them, so any amp plugin can do the amping.
//
//   node dry.mjs                    one tune for each plugin
//   node dry.mjs thrash-80s ...     any tune with an electric guitar
//
// The engine already sends each guitar's direct signal out to the captured amp and waits for it to come back.
// Here nothing answers. What is left on the main output is the band without guitars, and the direct signal is caught on its way out.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withInterval } from '../studio-takes/band.mjs';
import { decodeWav, measureWav } from '../../tools/loudness.mjs';

export const FIRST = { 'whalecore-stoner': 'Gojira', 'crimson-seven-prog': 'Petrucci X', 'thall-cataclysm': 'Misha Mansoor X', 'blues-shuffle': 'John Mayer X' };
const out = fileURLToPath(new URL('../out/own-amps/', import.meta.url));

// Runs inside the page. `print` is 'now' (Jam as it is), 'band' (no electric guitar) or 'dry' (first guitar left, second right).
async function printInPage(id, print) {
  const B = window.IntervalBand, song = await window.__pick(id);
  if (!song.band.gtr?.on || !['clean', 'crunch', 'heavy'].includes(song.band.gtr.voice)) throw Error(id + ' has no electric guitar');
  const engine = window.__ENGINE_SRC;
  // The tone shaping ahead of the captured amp belongs to that amp. A plugin wants the plain signal.
  // The built app shortens names, so this finds GTR_PRE by its shape: one voice, three numbers.
  const shaping = /\{\s*heavy:\s*\[[\d.]+,\s*[\d.]+,\s*[\d.]+\]\s*\}/g;
  if (print !== 'now' && engine.match(shaping)?.length !== 1) throw Error('The engine has changed: GTR_PRE was not found');
  const plain = engine.replace(shaping, '{}');
  const tap = `
;(() => {
  const Band = self.__BandProcessor, left = new Float32Array(128), right = new Float32Array(128), spareL = new Float32Array(128), spareR = new Float32Array(128);
  self.__BandProcessor = class extends Band {
    process(inputs, outputs) {
      const dry = ${print === 'dry'};
      left.fill(0); right.fill(0);
      const on = super.process(inputs, [dry ? [spareL, spareR] : outputs[0], [left, right]]);
      if (dry) { outputs[0][0].set(left); outputs[0][1].set(right); }
      return on;
    }
  };
})();`;
  // All three prints take the same route, so they hold the same bars and start on the same sample.
  let notes = '';
  const stems = async (s, plan, config, pass) => {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(plan.events)));
    notes = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
    if (print === 'now') return pass(config, null, true);
    window.__ENGINE_SRC = plain + tap;
    try { return await pass({ ...config, extAmp: true, namIn: .2, ampDrive: 1, studio: false }, null, false); } finally { window.__ENGINE_SRC = engine; }
  };
  const made = await B.renderSong(song, {}, null, { stems });
  window.__wav = new Uint8Array(await made.blob.arrayBuffer());
  return { bytes: window.__wav.length, title: song.title, notes };
}

function mono(samples, rate, gain) {
  const wav = Buffer.alloc(44 + samples.length * 3);
  wav.write('RIFF', 0); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 3, 28); wav.writeUInt16LE(3, 32); wav.writeUInt16LE(24, 34); wav.write('data', 36); wav.writeUInt32LE(samples.length * 3, 40);
  samples.forEach((x, i) => wav.writeIntLE(Math.round(Math.max(-1, Math.min(1, x * gain)) * 8388607), 44 + i * 3, 3));
  return wav;
}
const peakOf = ch => ch.reduce((m, x) => Math.max(m, Math.abs(x)), 0);

export async function printDry(tunes, say = console.log) {
  await withInterval(async page => {
    for (const id of tunes) {
      const dir = join(out, id), got = {};
      mkdirSync(dir, { recursive: true });
      let title;
      const performances = new Set();
      for (const print of ['now', 'band', 'dry']) {
        const info = await page.run(`(${printInPage})(${JSON.stringify(id)}, ${JSON.stringify(print)})`);
        got[print] = await page.wav(info.bytes);
        title = info.title;
        performances.add(info.notes);
      }
      if (performances.size !== 1) throw Error(`${id}: the band played it differently between prints, so the guitar would not fit`);
      writeFileSync(join(dir, 'Interval now.wav'), got.now);
      writeFileSync(join(dir, 'Band without guitar.wav'), got.band);
      const { channels, rate } = decodeWav(got.dry);
      const peaks = channels.map(peakOf), gain = 10 ** (-9 / 20) / Math.max(...peaks);
      const guitars = channels.filter((_, k) => peaks[k] > .0005);
      if (!guitars.length) throw Error(`${id}: the dry guitar came out silent`);
      if (Math.max(...peaks) > .89) throw Error(`${id}: the dry guitar clipped. Lower namIn and print again`);
      guitars.forEach((ch, k) => writeFileSync(join(dir, `Guitar ${k + 1} dry.wav`), mono(ch, rate, gain)));
      say(`${title}: ${guitars.length === 2 ? 'two guitars' : 'one guitar'} (printed at ${(20 * Math.log10(Math.max(...peaks))).toFixed(1)} dBFS), ${(channels[0].length / rate).toFixed(0)} s, band ${measureWav(got.band).integratedLUFS.toFixed(1)} LUFS, now ${measureWav(got.now).integratedLUFS.toFixed(1)} LUFS`);
    }
  });
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const tunes = process.argv.slice(2);
  printDry(tunes.length ? tunes : Object.keys(FIRST)).then(dir => console.log('\nIn ' + dir)).catch(e => { console.error('\n' + e.message); process.exitCode = 1; });
}
