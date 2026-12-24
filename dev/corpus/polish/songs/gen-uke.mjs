// node dev/corpus/polish/songs/gen-uke.mjs   writes dev/corpus/src/examples/u05s-susanna.md
// Ukulele figures carry one set of variations per register: high G, low G and D tuning (the app derives baritone).
// Pitches are computed from string and fret in each tuning; String 1 is the thinnest (A4 in C tuning). Beats are quarter notes.
import fs from 'node:fs';

const REG = {
  high: { tuning: [69, 64, 60, 67], name: (n) => n },
  low: { tuning: [69, 64, 60, 55], name: (n) => n },
  d: { tuning: [71, 66, 62, 69], name: (n) => ({ C: 'D', F: 'G', G7: 'A7', C7: 'D7' })[n] || n },
};
const r4 = (x) => Math.round(x * 10000) / 10000;
const GRIP = { C: '0003', F: '2010', G7: '0212', C7: '0001' }; // strings 4-3-2-1, as a chord box reads
const places = (g) => [...GRIP[g]].map((f, i) => `${4 - i}:${f}`); // strum order: string 4 first

function variant(reg, { id, label, description, bpm, events, changed, stayed, root = 'C' }) {
  const R = REG[reg], sec = 60 / bpm, score = [], contacts = [], seen = new Set();
  let end = 0;
  for (const [beat, len, ps, roll = 0] of events) {
    ps.forEach((p, i) => {
      const [s, f] = p.split(':').map(Number);
      const at = beat * sec + i * roll, length = Math.max(0.05, len * sec - i * roll);
      score.push({ contact: { string: s, fret: f }, midi: R.tuning[s - 1] + f, at: r4(at), length: r4(length), trim: 0.65 });
      if (!seen.has(p)) { seen.add(p); contacts.push({ string: s, fret: f }); }
      end = Math.max(end, at + length);
    });
  }
  score.sort((a, b) => a.at - b.at);
  const rt = R.name(root);
  const v = { id: `${id}-${reg}`, label, description, setup: { tuning: R.tuning, capo: 0 }, score, contacts, duration: r4(end), bpm, tempo: bpm, register: reg, root: rt, collection: { root: rt, scale: 'major' } };
  if (changed) v.changed = changed;
  if (stayed) v.stayed = stayed;
  return v;
}

// The verse tune, lines 1 and 2, on strings 3 to 1 (the same places in every register).
const N = { C: '3:0', D: '3:2', E: '2:0', F: '2:1', G: '2:3', A: '1:0' };
const tune = [['C', .5], ['D', .5],
  ['E', .5], ['G', .5], ['G', .75], ['A', .25], ['G', .5], ['E', .5], ['C', .75], ['D', .25],
  ['E', .5], ['E', .5], ['D', .5], ['C', .5], ['D', 1], ['C', .5], ['D', .5],
  ['E', .5], ['G', .5], ['G', .75], ['A', .25], ['G', .5], ['E', .5], ['C', .75], ['D', .25],
  ['E', .5], ['E', .5], ['D', .5], ['D', .5], ['C', 2]];
function melody() { const ev = []; let b = 0; for (const [n, d] of tune) { ev.push([b, d * 0.92, [N[n]]]); b += d; } return ev; }

// Down, down-up, down, down-up: strums on 1, 2, 2-and, 3, 4, 4-and. Upstrums are lighter: strings 1 to 3 only, from string 1.
const SLOTS = [[0, 1, 'd'], [1, 0.5, 'd'], [1.5, 0.5, 'u'], [2, 1, 'd'], [3, 0.5, 'd'], [3.5, 0.5, 'u']];
function strum(bars) { // bars: [['C'], ['C','G7'], ...]; two chords split the bar at beat 3
  const ev = [];
  bars.forEach((bar, i) => {
    for (const [b, len, dir] of SLOTS) {
      const g = bar.length === 2 && b >= 2 ? bar[1] : bar[0];
      const ps = dir === 'd' ? places(g) : places(g).slice(1).reverse();
      ev.push([i * 4 + b, len * 0.95, ps, 0.012]);
    }
  });
  return ev;
}
function hits(seq, beats = 2) { return seq.map((g, i) => [i * beats, beats * 0.95, places(g), 0.03]); }

const verse = [['C'], ['C', 'G7'], ['C'], ['G7', 'C']];
const chorus = [['F'], ['C', 'G7'], ['C'], ['G7', 'C']];
const variants = [];
for (const reg of ['high', 'low', 'd']) {
  variants.push(
    variant(reg, { id: 'verse', label: 'The verse · strummed', bpm: 100, events: strum(verse),
      description: 'Four bars: C, then C and G7, then C, then G7 and C. Down, down-up, down, down-up in every bar.' }),
    variant(reg, { id: 'tune', label: 'The tune · first two lines', bpm: 100, events: melody(),
      description: 'Two short notes to start, then four bars on strings 3, 2 and 1. Every note sits in the first three frets.' }),
    variant(reg, { id: 'g7c', label: 'G7, then C', bpm: 60, events: hits(['G7', 'C', 'G7', 'C']),
      changed: 'String 2: F falls to E. String 1: B rises to C. String 3: D falls to C.', stayed: 'String 4, open G.',
      description: 'Two beats each, twice. Three strings move, and two of them by a single fret.' }),
    variant(reg, { id: 'pull', label: 'Only the two that move a fret', bpm: 60, events: [[0, 1.9, ['2:1', '1:2']], [2, 1.9, ['2:0', '1:3']], [4, 1.9, ['2:1', '1:2']], [6, 1.9, ['2:0', '1:3']]],
      changed: 'F down a fret to E; B up a fret to C.', stayed: 'Nothing else is played.',
      description: 'Strings 2 and 1 alone: F and B, then E and C.' }),
    variant(reg, { id: 'stop', label: 'Stopping on G7 · wrong on purpose', bpm: 100, events: strum([['C'], ['C', 'G7'], ['C'], ['G7']]),
      description: 'The verse again, but the last two beats stay on G7, and the song stops there.' }),
    variant(reg, { id: 'chorus', label: 'The chorus · strummed', bpm: 100, events: strum(chorus),
      description: 'Four bars: F, then C and G7, then C, then G7 and C.' }),
    variant(reg, { id: 'c7f', label: 'C7, then F', bpm: 60, events: hits(['C7', 'F', 'C7', 'F']), root: 'F',
      changed: 'String 1: B♭ falls to A. String 2: E rises to F. String 4: G rises to A.', stayed: 'String 3, open C.',
      description: 'Two beats each, twice. One finger made C into C7; F answers it.' }),
  );
}
// the D-tuning copies sound a whole step higher; their chord names follow
for (const v of variants.filter((x) => x.register === 'd')) {
  v.description = v.description + ' (D tuning: the same shapes, a whole step higher.)';
}

const out = ['---', 'domain: example', 'id: u05s-susanna', 'title: "Oh! Susanna"', 'instrument: ukulele', 'bpm: 100',
  'source: "u05S · Oh! Susanna: the chord that leans home"',
  'description: "A song from 1848 in C, three chords: C, F and G7, with a strum that lands after 2 and after 4."',
  'variants:', ...variants.map((v) => '  - ' + JSON.stringify(v)), '---', ''].join('\n');
fs.writeFileSync(new URL('../../src/examples/u05s-susanna.md', import.meta.url), out);
console.log('u05s-susanna', variants.length, 'variants', variants.filter((v) => v.register === 'high').map((v) => `${v.label} ${v.duration}s`).join(' | '));
