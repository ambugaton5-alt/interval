// Cut a small sample bank for the Practice prototype from recordings already in
// this repository. Reads inst/, kits/, rooms/ and rig/. Writes bank.js here.
// Run from the checkout root: FFMPEG=<ffmpeg with libmp3lame> node dev/design/practice-dec16/bank.mjs
import {readFileSync, writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {tone} from '../../sound-lab/crosswalk/tone.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../../..');
const ffmpeg = process.env.FFMPEG || 'ffmpeg';
const json = f => JSON.parse(readFileSync(path.join(root, f)));
function ff(args, input) {
  const r = spawnSync(ffmpeg, ['-v', 'error', ...args], {input, windowsHide: true, maxBuffer: 2 ** 30});
  if (r.error) throw r.error;
  if (r.status) throw Error(r.stderr.toString());
  return r.stdout;
}
function pcm(file, channels, rate) {
  const b = ff(['-i', path.join(root, file), '-ac', String(channels), '-ar', String(rate), '-f', 'f32le', '-']);
  const all = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  return Array.from({length: channels}, (_, c) => Float32Array.from({length: all.length / channels}, (_, i) => all[i * channels + c]));
}
// Each pack starts with a marker, so a decoder's own padding can be measured.
function marker(x, expected = 4096) {
  let at = 0, top = 0;
  for (let i = 0; i < expected * 2; i++) if (Math.abs(x[i]) > top) { top = Math.abs(x[i]); at = i; }
  return top > .05 ? at - expected : 0;
}
const cache = new Map();
function cut(file, meta, zone, seconds) {
  if (!cache.has(file)) {
    const x = pcm(file, meta.channels, meta.sr), shift = marker(x[0]);
    console.log('  decoded', file, 'shift', shift);
    cache.set(file, [x, shift]);
  }
  const [x, shift] = cache.get(file), from = zone.start + shift;
  const n = Math.min(zone.len, Math.round(seconds * meta.sr));
  return x.map(ch => ch.slice(from, from + n));
}
const rms = (x, n) => { let s = 0; for (let i = 0; i < n; i++) s += x[i] * x[i]; return Math.sqrt(s / n); };
const peak = x => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
function shape(chs, rate, fade, gain = 1) {
  const n = chs[0].length, f = Math.round(fade * rate);
  return chs.map(x => x.map((v, i) => v * gain * Math.min(1, i / 16) * (i > n - f ? Math.sin((n - i) / f * Math.PI / 2) ** 2 : 1)));
}
function sprite(name, rate, channels, bitrate, notes) {
  const gap = Math.round(rate * .04), zones = [];
  let at = 8192;
  for (const n of notes) { zones.push({...n.zone, at: at / rate, len: n.pcm[0].length / rate}); n.at = at; at += n.pcm[0].length + gap; }
  const out = new Float32Array((at + 4096) * channels);
  for (let c = 0; c < channels; c++) out[4096 * channels + c] = .9;
  for (const n of notes) for (let c = 0; c < channels; c++) n.pcm[c].forEach((v, i) => { out[(n.at + i) * channels + c] = v; });
  assert(peak(out) < 1, name + ' clips');
  const mp3 = ff(['-f', 'f32le', '-ar', String(rate), '-ac', String(channels), '-i', '-', '-c:a', 'libmp3lame', '-b:a', bitrate, '-f', 'mp3', '-'], Buffer.from(out.buffer));
  console.log(name, notes.length, 'zones', (at / rate).toFixed(1) + ' s', (mp3.length / 1024).toFixed(0) + ' KB');
  return {rate, mark: 4096 / rate, zones, mp3: mp3.toString('base64')};
}
const bank = {};

// Rhodes. Three dynamics, level-matched, so a touch change alters the tone and never jumps.
{
  const m = json('inst/ep-hd.json'), notes = [];
  const roots = [...new Set(m.zones.map(z => z.root))].filter(r => r >= 49 && r <= 82);
  for (const r of roots) {
    [.45, .64, .8].forEach((v, k) => {
      const z = m.zones.findLast(z => z.root === r && z.vlo <= v), x = cut('inst/' + m.parts[z.part].file, m, z, 3.9);
      const g = Math.min(.11 / rms(x[0], m.sr * .4), .8 / peak(x[0]));
      notes.push({zone: {n: r, k, tune: z.tune}, pcm: shape(x, m.sr, .9, g)});
    });
  }
  bank.keys = sprite('keys', m.sr, 1, '96k', notes);
}
// Guitar. Every position is its own recording. The clean amp and cabinet capture is baked in.
{
  const m = json('inst/lead.json'), notes = [];
  for (let s = 0; s < 6; s++) for (const f of [0, 1, 2, 3, 4, 5, 7, 9, 11]) {
    const z = m.zones.find(z => z.str === s && z.fret === f && !z.pm && !z.art && !z.tech);
    assert(z, `guitar ${s} ${f}`);
    const x = cut('inst/' + m.parts[z.part].file, m, z, f <= 3 ? 3.4 : 2.1);
    // A moderate pick: keep the amp clean and the attack intact.
    const top = peak(x[0]), di = x[0].map(v => v * .16 / top);
    const y = await tone(di, 'neosoul');
    const g = Math.min(.1 / rms(y, m.sr * .4), .8 / peak(y));
    notes.push({zone: {s: 6 - s, f, tune: z.tune}, pcm: shape([y], m.sr, f <= 3 ? .8 : .5, g)});
  }
  bank.guitar = sprite('guitar', m.sr, 1, '80k', notes);
}
// Fingered bass, only the notes near these parts.
{
  const m = json('inst/bass-hd.json'), notes = [];
  for (const r of [28, 29, 31, 33, 34, 35, 36, 38, 40, 41, 43, 45]) {
    const zs = m.zones.filter(z => z.root === r), mid = zs.filter(z => z.vlo > .5 && z.vlo < .6), hard = zs.filter(z => z.vlo > .7 && z.vlo < .8);
    assert(mid.length && hard.length, 'bass ' + r);
    [mid[0], mid[1] ?? mid[0], hard[0]].forEach((z, k) => {
      const x = cut('inst/' + m.parts[z.part].file, m, z, 2.3);
      const g = Math.min(.16 / rms(x[0], m.sr * .4), .8 / peak(x[0]));
      notes.push({zone: {n: r, k, tune: z.tune}, pcm: shape(x, m.sr, .3, g)});
    });
  }
  bank.bass = sprite('bass', m.sr, 1, '64k', notes);
}
// Kit, click and room share a stereo pack.
{
  const m = json('kits/vintage.json'), notes = [];
  const want = {K: [.3886, .5054, .5512, .5824, .7528, .871], S: [.2332, .2578, .2904, .4523, .53, .5778, .6677], X: [.3621, .3843, .4833, .5045, .6289, .8493],
    H: [.239, .2629, .3293, .3735, .4498, .4921, .5502, .6353], O: [.2835, .4158], P: [.3433, .4308], R: [.3921, .4984, .6772], C: [.1082, .2448]};
  for (const [lane, vs] of Object.entries(want)) for (const v of vs) {
    const z = m.zones.find(z => z.lane === lane && z.v === v);
    assert(z, lane + v);
    notes.push({zone: {lane, v}, pcm: shape(cut('kits/vintage.mp3', m, z, lane === 'C' ? 2.2 : lane === 'R' ? 1.1 : lane === 'H' ? .45 : .8), m.sr, lane === 'H' ? .12 : .25, .8)});
  }
  const c = json('kits/click.json');
  for (const [k, z] of [[1, c.zones.find(z => z.lane === 'W' && z.accent)], [0, c.zones.find(z => z.lane === 'W' && z.v === .8511)]])
    notes.push({zone: {lane: 'click', v: k}, pcm: shape(cut('kits/click.mp3', c, z, .3), c.sr, .1, .6)});
  const room = pcm('rooms/room.wav', 2, m.sr).map(x => x.slice(0, Math.round(m.sr * 1.1)));
  const g = .8 / Math.max(...room.map(peak));
  notes.push({zone: {lane: 'room', v: 1}, pcm: shape(room, m.sr, .6, g)});
  bank.kit = sprite('kit', m.sr, 2, '128k', notes);
}
const head = `// Built by bank.mjs from recordings in this repository. Cut, level-matched and encoded for a local prototype.
// Rhodes: jRhodes3d by Jeff Learman, CC BY 4.0. Guitar: Guitar-TECHS player 1 by Hegel Pedroza, Wallace Abreu,
// Ryan M. Corey and Iran R. Roman, CC BY 4.0, through RiffSmith Clean by Matt Hartman (rig/CREDITS.txt).
// Bass: Black And Blue Basses by Karoryfer Samples, CC0. Kit: Gogodze Phu Vol II by Karoryfer Lecolds (CC0) with
// cymbals from DRSKit by the DrumGizmo team and DRSDrums, CC BY 4.0. Click: VCSL by Versilian Studios, CC0.
// Room: see rooms/rooms.json. CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
`;
const text = head + 'window.IntervalBank=' + JSON.stringify(bank) + ';\n';
writeFileSync(path.join(here, 'bank.js'), text);
console.log('bank.js', (text.length / 1048576).toFixed(2), 'MB');
