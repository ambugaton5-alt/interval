// S-M · Write the band. Blind old-versus-new pairs of Jam tracks and build the listening page.
//   node dev/project/library/listen.mjs four-chords-g bluegrass-break ...
// Reads out/<id>-old.wav and out/<id>.wav. Writes listen/ (page and audio parts) and out/key.json (the answer key, local only).
// Loudness: both versions are turned down to the quieter one's integrated loudness (gain only), so nothing new can clip.
// The key is drawn with crypto.randomInt and never printed.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { randomInt, createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeWav, measure } from '../../tools/loudness.mjs';
import { readLibrary } from './lib.mjs';
const ENTRANTS = ['old', 'new'];
const lib = readLibrary().tracks;
const ROUNDS = { rounds: process.argv.slice(2).filter((a) => !a.startsWith('--')).map((id) => { const t = lib.find((x) => x.id === 'v2:' + id.replace(/^v2:/, '')); return { id: id.replace(/^v2:/, ''), genre: t ? t.title : id, progression: t ? t.subtitle || '' : '' }; }) };

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'), listen = path.join(here, 'listen');
const PART = Number(process.env.PART_MB || 20) << 20; // bytes per audio part (artifact files are capped at 32 MiB)

function encodeWav(channels, rate, gain) {
  const n = channels[0].length, data = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) {
    const v = Math.max(-1, Math.min(1, channels[c][i] * gain));
    data.writeInt16LE(Math.round(v * 32767), (i * 2 + c) * 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

rmSync(listen, { recursive: true, force: true });
mkdirSync(path.join(listen, 'audio'), { recursive: true });
const key = { made: new Date().toISOString(), rounds: {} };
const pairs = [];
const allowMissing = process.argv.includes('--allow-missing');
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
for (const r of ROUNDS.rounds) {
  const fileOf = (w) => path.join(out, w === 'new' ? `${r.id}.wav` : `${r.id}-old.wav`);
  const missing = ENTRANTS.filter((who) => !existsSync(fileOf(who)));
  const who = ENTRANTS.filter((w) => !missing.includes(w));
  if (missing.length && !allowMissing) { console.log(`stop: ${r.id} has no render from ${missing.join(', ')} (or pass --allow-missing)`); process.exit(1); }
  if (who.length < 2) { console.log(`skip ${r.id}: fewer than two renders`); continue; }
  const files = who.map(fileOf);
  const dec = files.map((f) => decodeWav(readFileSync(f)));
  const m = dec.map((d) => measure(d.channels, d.rate));
  const target = Math.min(...m.map((x) => x.integratedLUFS));
  const order = shuffle(who.map((_, i) => i));
  const labels = {};
  const audio = [];
  order.forEach((idx, slot) => {
    const L = 'ABCDEFGH'[slot];
    const gainDb = target - m[idx].integratedLUFS;
    const wav = encodeWav(dec[idx].channels, dec[idx].rate, 10 ** (gainDb / 20));
    // Each part is a complete WAV of consecutive frames; the page joins their PCM back into one file.
    const parts = [], pcm = wav.subarray(44), frameBytes = 4, per = Math.floor(PART / frameBytes) * frameBytes;
    for (let o = 0, p = 0; o < pcm.length; o += per, p++) {
      const slice = pcm.subarray(o, o + per), h = Buffer.from(wav.subarray(0, 44));
      h.writeUInt32LE(36 + slice.length, 4); h.writeUInt32LE(slice.length, 40);
      const name = `${r.id}-${L}-${p}.wav`;
      writeFileSync(path.join(listen, 'audio', name), Buffer.concat([h, slice]));
      parts.push('audio/' + name);
    }
    const after = measure(decodeWav(wav).channels, dec[idx].rate);
    labels[L] = { entrant: who[idx], gainDb: +gainDb.toFixed(2), lufs: +after.integratedLUFS.toFixed(2), truePeak: +after.truePeakDBTP.toFixed(2),
      seconds: +(dec[idx].channels[0].length / dec[idx].rate).toFixed(1), sha256: createHash('sha256').update(wav).digest('hex') };
    audio.push({ label: L, parts, seconds: labels[L].seconds });
  });
  key.rounds[r.id] = labels;
  pairs.push({ id: r.id, genre: r.genre, progression: r.progression, audio });
  console.log(`${r.id}: matched at ${target.toFixed(1)} LUFS (key written, not shown)`);
}
writeFileSync(path.join(out, 'key.json'), JSON.stringify(key, null, 2));
const tpl = readFileSync(path.join(here, 'tools', 'listen.html'), 'utf8');
writeFileSync(path.join(listen, 'index.html'), tpl.replace('/*PAIRS*/[]', JSON.stringify(pairs)));
console.log(`Listening page: ${path.join(listen, 'index.html')} · ${pairs.length} rounds`);
