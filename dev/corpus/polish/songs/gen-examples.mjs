// node dev/corpus/polish/songs/gen-examples.mjs   writes dev/corpus/src/examples/{b08s-greensleeves,b09s-sun}.md
// Every pitch is computed from string and fret in standard tuning; every time from beats and the variation's tempo.
// String 1 is the thinnest (E4). Beats: quarter notes for Greensleeves (3/4), eighth notes for the Rising Sun (6/8).
import fs from 'node:fs';

const OPEN = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };
const SETUP = { tuning: [64, 59, 55, 50, 45, 40], capo: 0 };
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const r4 = (x) => Math.round(x * 10000) / 10000;

// a place is "s:f"; ev(beat, lengthInBeats, ...places)
function variant({ id, label, description, bpm, root = 'A', scale = 'minor', events, changed, stayed, tones, trim = 0.65 }) {
  const sec = 60 / bpm, score = [], contacts = [], seen = new Set();
  let end = 0;
  for (const [beat, len, places, roll = 0] of events) {
    places.forEach((p, i) => {
      const [s, f] = p.split(':').map(Number);
      const at = beat * sec + i * roll, length = Math.max(0.05, len * sec - i * roll);
      score.push({ contact: { string: s, fret: f }, midi: OPEN[s] + f, at: r4(at), length: r4(length), trim });
      if (!seen.has(p)) { seen.add(p); contacts.push({ string: s, fret: f }); }
      end = Math.max(end, at + length);
    });
  }
  score.sort((a, b) => a.at - b.at);
  const v = { id, label, description, setup: SETUP, score, contacts, duration: r4(end), bpm, tempo: bpm, root, collection: { root, scale } };
  if (tones) v.tones = tones.map(([n, d]) => ({ name: n, pc: NAMES.indexOf(n), degree: d }));
  if (changed) v.changed = changed;
  if (stayed) v.stayed = stayed;
  return v;
}

// ---------- Greensleeves (3/4, quarter-note beats) ----------
// Melody an octave below the written guitar part, as a guitar sounds it: open position on strings 4 to 1.
const P = { E3: '4:2', 'F#3': '4:4', G3: '3:0', 'G#3': '3:1', A3: '3:2', B3: '2:0', C4: '2:1', D4: '2:3', E4: '1:0', F4: '1:1', 'F#4': '1:2', G4: '1:3' };
const tuneVerse = [ // bars 1–16 after the pickup; [note, beats]
  [['C4', 2], ['D4', 1]], [['E4', 1.5], ['F4', 0.5], ['E4', 1]], [['D4', 2], ['B3', 1]], [['G3', 1.5], ['A3', 0.5], ['B3', 1]],
  [['C4', 2], ['A3', 1]], [['A3', 1.5], ['G#3', 0.5], ['A3', 1]], [['B3', 2], ['G#3', 1]], [['E3', 2], ['A3', 1]],
  [['C4', 2], ['D4', 1]], [['E4', 1.5], ['F4', 0.5], ['E4', 1]], [['D4', 2], ['B3', 1]], [['G3', 1.5], ['A3', 0.5], ['B3', 1]],
  [['C4', 1.5], ['B3', 0.5], ['A3', 1]], [['G#3', 1.5], ['F#3', 0.5], ['G#3', 1]], [['A3', 3]], [['A3', 3]],
];
const tuneChorus = [
  [['G4', 3]], [['G4', 1.5], ['F#4', 0.5], ['E4', 1]], [['D4', 2], ['B3', 1]], [['G3', 1.5], ['A3', 0.5], ['B3', 1]],
  [['C4', 2], ['A3', 1]], [['A3', 1.5], ['G#3', 0.5], ['A3', 1]], [['B3', 2], ['G#3', 1]], [['E3', 3]],
  [['G4', 3]], [['G4', 1.5], ['F#4', 0.5], ['E4', 1]], [['D4', 2], ['B3', 1]], [['G3', 1.5], ['A3', 0.5], ['B3', 1]],
  [['C4', 1.5], ['B3', 0.5], ['A3', 1]], [['G#3', 1.5], ['F#3', 0.5], ['G#3', 1]], [['A3', 3]], [['A3', 3]],
];
const chordsVerse = ['Am', 'C', 'G', 'Em', 'Am', 'Am', 'E', 'E', 'Am', 'C', 'G', 'Em', 'Am', 'E', 'Am', 'Am'];
const chordsChorus = ['C', 'Em', 'G', 'Em', 'Am', 'Am', 'E', 'E', 'C', 'Em', 'G', 'Em', 'Am', 'E', 'Am', 'Am'];
// bass on 1, strum of strings 3, 2, 1 on 2 and 3 (B05W)
const WALTZ = { Am: ['5:0', ['3:2', '2:1', '1:0']], C: ['5:3', ['3:0', '2:1', '1:0']], G: ['6:3', ['3:0', '2:0', '1:3']], Em: ['6:0', ['3:0', '2:0', '1:0']], E: ['6:0', ['3:1', '2:0', '1:0']] };

function melody(bars, startBeat = 0, pickup = false, swap) {
  const ev = []; let b = startBeat;
  if (pickup) { ev.push([b, 1, [P.A3]]); b += 1; }
  bars.forEach((bar, i) => { for (const [n, d] of bar) { const note = swap && swap.bar === i ? (swap.map[n] || n) : n; ev.push([b, d * 0.95, [P[note]]]); b += d; } });
  return ev;
}
function waltz(chords, startBeat = 0) {
  const ev = [];
  chords.forEach((c, i) => { const [bass, top] = WALTZ[c], b = startBeat + i * 3; ev.push([b, 3, [bass]]); ev.push([b + 1, 0.9, top, 0.012]); ev.push([b + 2, 0.9, top, 0.012]); });
  return ev;
}
function bassUnder(chords, startBeat) { return chords.map((c, i) => [startBeat + i * 3, 3, [WALTZ[c][0]]]); }

const excerpt = tuneVerse.slice(3, 7), exChords = chordsVerse.slice(3, 7);
const green = [
  variant({ id: 'tune1', label: 'The first half · the tune', bpm: 84, events: melody(tuneVerse, 0, true),
    description: 'A pickup on A, then sixteen bars of three on strings 4 to 1, all in open position. Finger number matches fret number.' }),
  variant({ id: 'gs', label: 'Bars 4 to 7 · G, then G♯', bpm: 76, events: [...melody(excerpt, 0), ...bassUnder(exChords, 0)],
    description: 'Four bars with the bass under them: E, A, A, E. The first climbs through an open G; the last two lean on G♯, a fret higher.' }),
  variant({ id: 'swap', label: 'Bar 4 with G♯ · wrong on purpose', bpm: 76, events: [...melody(excerpt, 0, false, { bar: 0, map: { G3: 'G#3' } }), ...bassUnder(exChords, 0)],
    changed: 'The first note: G on open string 3 became G♯ at fret 1.', stayed: 'Every other note, and the bass E under it.',
    description: 'The same four bars, with the open G in the first bar raised to G♯. Nothing else moves.' }),
  variant({ id: 'em-e', label: 'Em, then E · one finger', bpm: 80, root: 'E', scale: 'minor', events: waltz(['Em', 'E', 'Em', 'E']),
    changed: 'String 3: open G becomes G♯ at fret 1.', stayed: 'The bass E and strings 2 and 1.',
    description: 'Bass, strum, strum on each. On the three thinnest strings the two chords differ by one finger.' }),
  variant({ id: 'chords1', label: 'The first half · bass, strum, strum', bpm: 84, events: waltz(chordsVerse),
    description: 'Sixteen bars: Am, C, G, Em, Am, Am, E, E, then the same four and Am, E, Am, Am.' }),
  variant({ id: 'tune2', label: 'The second half · the tune', bpm: 84, events: melody(tuneChorus, 0),
    description: 'It starts on G at fret 3 of string 1 and steps down through F♯, the same one-fret choice as G and G♯, on string 1.' }),
];

// ---------- The House of the Rising Sun (6/8, eighth-note beats) ----------
// Thumb on the bass, then strings 3, 2, 1, 2, 3: six notes a bar, left ringing.
const SUN = { Am: ['5:0', '3:2', '2:1', '1:0'], C: ['5:3', '3:0', '2:1', '1:0'], D: ['4:0', '3:2', '2:3', '1:2'], F: ['4:3', '3:2', '2:1', '1:0'], E: ['6:0', '3:1', '2:0', '1:0'] };
const verse = ['Am', 'C', 'D', 'F', 'Am', 'C', 'E', 'E', 'Am', 'C', 'D', 'F', 'Am', 'E', 'Am', 'E'];
function pick(chords, only) {
  const ev = [];
  chords.forEach((c, i) => {
    const [bass, s3, s2, s1] = SUN[c], b = i * 6;
    const seq = [[0, bass], [1, s3], [2, s2], [3, s1], [4, s2], [5, s3]];
    for (const [k, p] of seq) {
      const str = +p.split(':')[0];
      if (only && str !== only) continue;
      ev.push([b + k, only ? 2.8 : 6 - k, [p]]);
    }
  });
  return ev;
}
const sun = [
  variant({ id: 'verse', label: 'The verse · picked', bpm: 120, events: pick(verse),
    description: 'Sixteen bars of six: Am, C, D, F, Am, C, E, E, then Am, C, D, F, Am, E, Am, E. The thumb plays the bass, the fingers 3, 2, 1, 2, 3.' }),
  variant({ id: 'am', label: 'Am · thumb, then 3, 2, 1, 2, 3', bpm: 90, events: pick(['Am', 'Am']), tones: [['A', '1'], ['C', '♭3'], ['E', '5']],
    description: 'Twice through. Count 1 2 3, 4 5 6: the thumb on 1, string 1 on 4, and everything left ringing.' }),
  variant({ id: 'line1', label: 'Am, C, D, F · the first line', bpm: 108, events: pick(['Am', 'C', 'D', 'F']),
    description: 'One bar each. The thumb finds a new string for C, D and F. The fingers mostly stay on 3, 2 and 1.' }),
  variant({ id: 's1', label: 'Only string 1', bpm: 120, events: pick(verse, 1),
    description: 'The whole verse with only the note string 1 plays in each bar, on count 4.' }),
  variant({ id: 's3', label: 'Only string 3', bpm: 120, events: pick(verse, 3),
    description: 'The whole verse with only string 3, on counts 2 and 6. Listen for the bars where G becomes G♯.' }),
];

const yaml = (s) => JSON.stringify(s);
function write(id, title, bpm, source, description, variants) {
  const out = ['---', 'domain: example', `id: ${id}`, `title: ${yaml(title)}`, 'instrument: guitar', `bpm: ${bpm}`, `source: ${yaml(source)}`,
    `description: ${yaml(description)}`, 'variants:', ...variants.map((v) => '  - ' + JSON.stringify(v)), '---', ''].join('\n');
  const f = new URL(`../../src/examples/${id}.md`, import.meta.url);
  fs.writeFileSync(f, out);
  console.log(id, variants.length, 'variants', variants.map((v) => `${v.label} ${v.duration}s`).join(' | '));
}
write('b08s-greensleeves', 'Greensleeves', 84, 'B08S · Greensleeves: the note that changes its mind',
  'A tune from the 1500s in A minor, in three: open position for the tune, five open chords under it.', green);
write('b09s-sun', 'The House of the Rising Sun', 120, 'B09S · The House of the Rising Sun',
  'A traditional song in A minor, in six: one picking pattern, five chords, sixteen bars.', sun);
