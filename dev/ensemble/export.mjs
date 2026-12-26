// Finished files from a song: the track, a loop that joins without a seam, stems,
// MIDI, the editable song and the notes everyone played.
//   node dev/ensemble/export.mjs song.json out/folder [track loop stems midi score]
import fs from 'node:fs'; import path from 'node:path';
import { T } from '../src/ensemble/theory.mjs'; import { Song, audit } from '../src/ensemble/song.mjs'; import { perform } from '../src/ensemble/feel.mjs'; import { toMidi } from '../src/ensemble/midi.mjs'; import { decisive } from '../src/ensemble/explain.mjs';
import { render, wav, match, loud } from './host.mjs'; import { report } from './ears.mjs'; import { drummers } from './try-band.mjs'; import { SR } from '../src/ensemble/dsp/bank.mjs';
process.env.IV_AMPS ??= 'full';
const used = (sheet, score) => ({ ...sheet, ch: Object.fromEntries(Object.entries(sheet.ch).filter(([k]) => score.tracks[k]?.length)) });

/** This runs in a program of its own, so the soloist's language and the band's book have to be read here too, as live/studio.mjs does for the live band. Without the first a finished file has no soloist, whatever the song says. */
export async function everybody() { const { Fluent } = await import('../src/ensemble/fluent/fluent.mjs'), { speakWith } = await import('../src/ensemble/ensemble.mjs'); speakWith(new Fluent(fs.readFileSync(new URL('../src/ensemble/fluent/fluent.bin', import.meta.url))), { tunes: false }); return (await import('./written/home.mjs')).readBook(); }

/** `only` or `mute` pick players. The level is matched once, on the whole mix. */
export async function exportSong(doc, dir, { what = ['track'], name = null, only = null, mute = [], target = -16, tail = 3, sheet = null, first = null } = {}) {
  const song = doc instanceof Song ? doc : new Song(doc, { drummers }), score = song.score(), S = sheet || used(song.sheet(), score), base = path.join(dir, name || (song.doc.title || song.doc.style).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')), out = { files: [], loud: null, bars: score.tl.bars.length }, ev = song.events({ only, mute }), sec = score.len / T * 60 / score.bpm; fs.mkdirSync(dir, { recursive: true });
  const put = (f, L, R) => { wav(f, L, R); out.files.push(f); };
  if (what.includes('track') || what.includes('stems')) {
    const r = await render(S, ev, sec + tail, { stems: what.includes('stems') }), m = match(r.L, r.R, target); out.gain = m.L.length ? Math.max(...sample(m.L)) / (Math.max(...sample(r.L)) || 1) : 1; out.loud = { lufs: m.lufs, peak: m.peak, held: m.held }; out.ears = report(m.L, m.R); out.late = r.late; out.cpu = +r.cpu.toFixed(3); if (what.includes('track')) put(base + '.wav', m.L, m.R);
    if (what.includes('stems')) for (const [k, [a, b]] of Object.entries(r.stems)) if (score.tracks[k]?.length) { const g = out.gain; put(`${base} stems/${k}.wav`, a.map(x => x * g), b.map(x => x * g)); }
  }
  if (what.includes('loop')) { // the second time round, so the tails of the first are already in it
    const lead = Math.round(.12 * SR), n = Math.round(sec * SR), two = perform(score, { mute: [...mute, ...song.silent()], only, passes: 3 }), r = await render(S, two, sec * 2 + 1), L = r.L.slice(lead + n - 480, lead + 2 * n - 480), R = r.R.slice(lead + n - 480, lead + 2 * n - 480), m = match(L, R, target); put(base + '-loop.wav', m.L, m.R); out.loop = { frames: n, lufs: m.lufs, peak: m.peak, seam: +Math.abs(L[0] - L.at(-1)).toFixed(4) };
  }
  if (what.includes('midi')) { const f = base + '.mid'; fs.writeFileSync(f, toMidi(score, ev, { title: song.doc.title || song.doc.style })); out.files.push(f); }
  if (what.includes('score')) { const f = base + '.song.json'; fs.writeFileSync(f, song.save()); out.files.push(f); const g = base + '.notes.json'; fs.writeFileSync(g, JSON.stringify({ title: song.doc.title, style: song.doc.style, bpm: score.bpm, key: score.chart.key.name, ticksPerBeat: T, sections: score.sections.map(s => ({ label: s.label, bar: s.from + 1, bars: s.n })), chart: score.tl.changes.map(c => [c.bar + 1, c.sym]), tracks: Object.fromEntries(Object.entries(score.tracks).filter(([, v]) => v.length).map(([k, v]) => [k, v.map(n => [n.t, n.d, n.m ?? n.lane, +n.v.toFixed(2), n.art || 0, n.by || n.role || 0])])) })); out.files.push(g); }
  out.audit = audit(score); out.decisive = decisive(score); return out;
}
const sample = a => { const o = [0]; for (let i = 0; i < a.length; i += 97) o.push(Math.abs(a[i])); return o.length > 60000 ? [o.reduce((x, y) => Math.max(x, y), 0)] : o; };
if (process.argv[1]?.endsWith('export.mjs')) { await everybody(); const [, , file, dir = 'dev/ensemble/out/exports', ...what] = process.argv, j = JSON.parse(fs.readFileSync(file)); const r = await exportSong(j.saved || j, dir, { what: what.length ? what : ['track', 'loop', 'midi', 'score'] }); console.log(JSON.stringify({ ...r, audit: undefined, decisive: r.decisive?.say }, null, 1)); }
