// Two short original pieces, written once and played by both sides. Times in beats; written out in seconds for the players.
import fs from 'node:fs';
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = s => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
// how each note is bowed: s = fresh bow, l = joined to the last note, p = slides into it, x = short off-the-string stroke
const line = (bpm, bars, rows) => { let bar = 0; const notes = []; for (const row of rows) { let b = bar * 4; for (const tok of row.split(/\s+/).filter(Boolean)) { const [p, len, how = 's'] = tok.split(':'); if (p !== '-') notes.push({ b, len: +len, n: midi(p), how }); b += +len; } if (Math.abs(b - bar * 4 - 4) > 1e-6) throw Error('bar ' + bar + ' is ' + (b - bar * 4)); bar++; } return { bpm, bars, notes }; };

export const PIECES = {
  line: { title: 'A violin line', phrases: [[0, 3], [3, 6], [6, 9]], voices: [line(84, 9, [
    // 1: joined notes and one long note that swells and falls away
    'A4:1.5:s D5:0.5:l F5:2:l', 'E5:1:s D5:0.5:l C5:0.5:l D5:1:l A4:1:l', 'Bb4:3:s -:1',
    // 2: quick starts and fast notes
    'D5:0.5:x D5:0.5:x F5:0.5:x D5:0.5:x A5:1:s G5:0.5:x F5:0.5:x', 'E5:0.25:s F5:0.25:l G5:0.25:l A5:0.25:l Bb5:0.25:s A5:0.25:l G5:0.25:l F5:0.25:l E5:0.5:x E5:0.5:x C#5:1:s', 'D5:0.5:x E5:0.5:x F5:2:s -:1',
    // 3: a slide up, a build and a quiet end
    'F5:1.5:s E5:0.5:l D5:1:l C#5:1:l', 'D5:1:s A5:3:p', 'G5:0.5:l E5:0.5:l D5:2.5:s -:0.5'])],
    loud: [[0, 60], [3, 85], [7, 80], [8, 50], [9.6, 118], [11, 40], [11.9, 40], [12, 95], [16, 105], [21, 115], [23, 60], [23.9, 60], [24, 70], [28, 75], [32, 120], [33, 75], [35.5, 25], [36, 25]] },
  chords: { title: 'Held chords', phrases: [[0, 4]], voices: ['E5:4:s|D5:4:l|D5:2:s C#5:2:l|D5:3.5:l -:0.5', 'A4:4:s|A4:4:s|Bb4:2:l A4:2:l|A4:3.5:s -:0.5', 'F4:4:s|F4:4:s|F4:2:s E4:2:l|F4:3.5:l -:0.5'].map(v => line(112, 4, v.split('|'))),
    loud: [[0, 70], [4, 80], [8, 85], [12, 115], [14, 95], [15.5, 50], [16, 40]] },
};
export function out(piece) {
  const P = PIECES[piece], s = 60 / P.voices[0].bpm, lead = 0.4;
  return { piece, title: P.title, bpm: P.voices[0].bpm, lead, seconds: P.voices[0].bars * 4 * s, phrases: P.phrases.map(([a, b]) => [a * 4 * s, b * 4 * s]),
    loud: P.loud.map(([b, v]) => [b * s, v]), voices: P.voices.map(v => v.notes.map(x => ({ t: x.b * s, d: x.len * s, n: x.n, how: x.how }))) };
}
if (process.argv[2]) { fs.mkdirSync(process.argv[2], { recursive: true }); for (const k of Object.keys(PIECES)) { fs.writeFileSync(`${process.argv[2]}/${k}.json`, JSON.stringify(out(k))); console.log(k, out(k).seconds.toFixed(2) + ' s', out(k).voices.map(v => v.length + ' notes').join(', ')); } }
