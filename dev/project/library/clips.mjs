// S-M sound check. Short solo clips of each band guitar and keys sound, as the Jam tracks play them, for Chris to judge.
//   node dev/project/library/clips.mjs --render   render every (track, part) alone through render.mjs --solo (Studio tier)
//   node dev/project/library/clips.mjs            cut, loudness-match and write sounds/ (page + WAV parts; then encode.mjs --dir sounds)
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeWav, measure } from '../../tools/loudness.mjs';
import { readLibrary, arrangeTrack } from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'), dir = path.join(here, 'sounds');
const CLIP_S = 15, TARGET = -20;

// [group, label, plain description, track, part, section]
const CLIPS = [
  ['Guitar', 'Acoustic, fingerpicked', 'Steel-string acoustic picking a pattern (Four Chords in G, verse)', 'four-chords-g', 'gtr', 'Verse 1'],
  ['Guitar', 'Acoustic, strummed', 'Steel-string acoustic strumming (Bluegrass, first pass)', 'bluegrass-break', 'gtr', 'Pass 1 · A'],
  ['Guitar', 'Clean electric, arpeggios', 'Clean electric picking chords note by note (Jangle, verse)', 'college-jangle', 'gtr', 'Verse'],
  ['Guitar', 'Clean electric, math rock', 'Clean electric tapping-style patterns in 5/8 (Math Rock, groove)', 'math-rock-58', 'gtr', 'Groove A'],
  ['Guitar', 'Crunchy electric, scratch', 'Slightly broken-up electric playing short choppy chords (Angular Indie, verse)', 'alt-indie-angular', 'gtr', 'Verse'],
  ['Guitar', 'Fuzz power chords', 'Distorted electric power chords (Grunge, loud chorus)', 'alt-grunge', 'gtr', 'Loud chorus'],
  ['Guitar', 'Heavy palm-muted riff', 'High-gain palm-muted chugs (Djent, main riff)', 'heavy-riff-pocket', 'gtr', 'Main riff'],
  ['Keys', 'Grand piano', 'Piano chords (Four Chords in G, chorus)', 'four-chords-g', 'keys', 'Chorus 1'],
  ['Keys', 'Electric piano', 'Rhodes-style electric piano (Math Rock, groove)', 'math-rock-58', 'keys', 'Groove A'],
  ['Keys', 'Strings', 'String section pad (Post-Rock, climax)', 'post-rock-build', 'keys', 'Climax'],
  ['Keys', 'Rock organ', 'Rock organ (Classic Rock, verse)', 'classic-rock', 'keys', 'Riff Verse'],
  ['Synths', 'Poly synth chords', '80s polysynth chords (Outrun, chorus)', 'synthwave-outrun', 'keys', 'Chorus'],
  ['Synths', 'Synth arpeggio', 'Pulse-wave arpeggio (Outrun, verse)', 'synthwave-outrun', 'synth', 'Verse'],
  ['Synths', 'Glass pad', 'Soft glassy pad (Dreamwave, chorus)', 'synthwave-dreamwave', 'keys', 'Sunset chorus'],
  ['Synths', 'Glass arpeggio', 'Bell-like arpeggio (Dreamwave, chorus)', 'synthwave-dreamwave', 'synth', 'Sunset chorus']
];

if (process.argv.includes('--render')) {
  const done = new Set();
  for (const [, , , id, part] of CLIPS) {
    const key = id + ':' + part;
    if (done.has(key)) continue; done.add(key);
    const r = spawnSync(process.execPath, [path.join(here, 'render.mjs'), '--solo', part, '--tag', 'solo-' + part, id], { encoding: 'utf8' });
    process.stdout.write((r.stdout || '').trim().split('\n').pop() + '\n');
  }
  process.exit(0);
}

function encodeWav(channels, rate, gain) {
  const n = channels[0].length, data = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, channels[c][i] * gain)) * 32767), (i * 2 + c) * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

rmSync(dir, { recursive: true, force: true });
mkdirSync(path.join(dir, 'audio'), { recursive: true });
const lib = readLibrary().tracks;
const rounds = [];
for (const [group, label, desc, id, part, section] of CLIPS) {
  const f = path.join(out, `${id}-solo-${part}.wav`);
  if (!existsSync(f)) { console.log(`skip ${label}: no ${path.basename(f)} (run --render)`); continue; }
  const t = lib.find((x) => x.id === 'v2:' + id);
  const si = t.sections.findIndex((s) => s.name === section);
  if (si < 0) { console.log(`skip ${label}: no section ${section}`); continue; }
  const { L } = await arrangeTrack(t);
  const startBar = t.sections.slice(0, si).reduce((n, s) => n + s.bars, 0);
  const d = decodeWav(readFileSync(f));
  const bars = Math.max(1, Math.round(CLIP_S / L.barSec));
  let a = Math.round((L.countIn || 0) * L.barSec * d.rate + startBar * L.barSec * d.rate);
  { // if the part is silent there, take the busiest stretch of the whole render instead (bar-aligned)
    const span = Math.round(bars * L.barSec * d.rate), rms = (x) => { let e = 0; const c = d.channels[0]; for (let i = x; i < Math.min(c.length, x + span); i += 64) e += c[i] * c[i]; return e; };
    if (rms(a) < 1e-3) { let best = a, be = -1; for (let bar = 0; bar * L.barSec * d.rate + span < d.channels[0].length; bar++) { const x = Math.round(bar * L.barSec * d.rate), e = rms(x); if (e > be) { be = e; best = x; } } console.log(`note ${label}: silent in ${section}, using the busiest stretch`); a = best; }
  }
  const b = Math.min(d.channels[0].length, a + Math.round(bars * L.barSec * d.rate) + Math.round(0.8 * d.rate)); // let the last bar ring a little
  const ch = d.channels.map((c) => c.slice(a, b));
  const fade = Math.round(0.6 * d.rate);
  for (const c of ch) for (let i = 0; i < fade; i++) c[c.length - 1 - i] *= i / fade;
  const m = measure(ch, d.rate);
  const gain = 10 ** ((TARGET - m.integratedLUFS) / 20) * Math.min(1, 10 ** ((-1.5 - m.truePeakDBTP - (TARGET - m.integratedLUFS)) / 20));
  const name = `audio/${String(rounds.length + 1).padStart(2, '0')}-${id}-${part}.wav`;
  writeFileSync(path.join(dir, name), encodeWav(ch, d.rate, gain));
  rounds.push({ id: `${id}-${part}`, group, genre: label, progression: desc, audio: [{ label: '', parts: [name], seconds: +(ch[0].length / d.rate).toFixed(1) }] });
  console.log(`ok   ${label} · ${(ch[0].length / d.rate).toFixed(1)} s · ${m.integratedLUFS.toFixed(1)} → ${TARGET} LUFS`);
}
const tpl = readFileSync(path.join(here, 'tools', 'sounds.html'), 'utf8');
writeFileSync(path.join(dir, 'index.html'), tpl.replace('/*PAIRS*/[]', JSON.stringify(rounds)));
console.log(`Sound check page: ${path.join(dir, 'index.html')} · ${rounds.length} clips`);
