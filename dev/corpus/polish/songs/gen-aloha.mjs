// node dev/corpus/polish/songs/gen-aloha.mjs   writes dev/corpus/src/examples/u11s-aloha.md
// Ukulele figures carry one set of variations per register: high G, low G and D tuning (the app derives baritone).
// Pitches are computed from string and fret in each tuning; String 1 is the thinnest (A4 in C tuning). Beats are quarter notes.
// Chords follow the traditional I, IV, V7 harmony of Aloha ʻOe (Liliʻuokalani, 1878), written in C, with the D7 that leads
// into G7 at the end of the verse and the C7 that opens the refrain. No melody is transcribed.
import fs from 'node:fs';

const REG = {
  high: { tuning: [69, 64, 60, 67], name: (n) => n },
  low: { tuning: [69, 64, 60, 55], name: (n) => n },
  d: { tuning: [71, 66, 62, 69], name: (n) => ({ C: 'D', F: 'G', G7: 'A7', C7: 'D7', D7: 'E7', A7: 'B7' })[n] || n },
};
const r4 = (x) => Math.round(x * 10000) / 10000;
const GRIP = { C: '0003', F: '2010', G7: '0212', C7: '0001', D7: '2020', A7: '0100' }; // strings 4-3-2-1, as a chord box reads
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

// The island strum from u11: down on 1, down-up on 2 and, up on the and of 3 (the hand misses beat 3), down-up on 4 and.
// Upstrums are lighter: strings 1 to 3 only, from string 1. A two-chord bar changes on beat 3.
const SLOTS = [[0, 1, 'd'], [1, 0.5, 'd'], [1.5, 1, 'u'], [2.5, 0.5, 'u'], [3, 0.5, 'd'], [3.5, 0.5, 'u']];
function strum(bars) {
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
const pair = (seq, beats = 2) => seq.map((ps, i) => [i * beats, beats * 0.95, ps]);

const turn = [['F', 'D7'], ['G7'], ['C', 'F'], ['C', 'C7'], ['F'], ['F'], ['C'], ['C']];
const variants = [];
for (const reg of ['high', 'low', 'd']) {
  variants.push(
    variant(reg, { id: 'turn', label: 'Into the refrain · strummed', bpm: 80, events: strum(turn),
      description: 'The last line of the verse, F and D7, G7, C and F, C and C7, then the first line of the refrain: F, F, C, C. The island strum throughout.' }),
    variant(reg, { id: 'chain', label: 'D7, G7, C', bpm: 60, events: hits(['D7', 'G7', 'C', 'C']),
      changed: 'String 2: F♯ falls to F, then to E. String 1: A climbs to B, then to C.',
      description: 'Two beats each, then C rings on. String 2 goes fret 2, fret 1, open; string 1 goes open, fret 2, fret 3.' }),
    variant(reg, { id: 'walk', label: 'Only strings 2 and 1', bpm: 60, events: pair([['2:2', '1:0'], ['2:1', '1:2'], ['2:0', '1:3'], ['2:0', '1:3']]),
      changed: 'F♯ to F to E underneath; A to B to C on top.', stayed: 'Nothing else is played.',
      description: 'The two strings that move, alone: one line falls a fret at a time while the other climbs.' }),
    variant(reg, { id: 'nod7', label: 'F, G7, C · without the D7', bpm: 60, events: hits(['F', 'G7', 'C', 'C']),
      changed: 'String 2 falls from F to E only when C arrives.', stayed: 'String 2 holds F from F to G7.',
      description: 'The same line with F where the D7 was. String 2 starts its fall a chord later.' }),
    variant(reg, { id: 'door', label: 'C, C7, then F', bpm: 60, events: hits(['C', 'C7', 'F', 'F']), root: 'F',
      changed: 'String 1: C falls to B♭, then to A. String 2: E rises to F. String 4: G rises to A.', stayed: 'String 3, open C.',
      description: 'The end of the verse into the first chord of the refrain, two beats each.' }),
    variant(reg, { id: 'links', label: 'A7, D7, G7, C · the chain', bpm: 60, events: hits(['A7', 'D7', 'G7', 'C', 'C']), root: 'C',
      changed: 'String 3: C♯ falls to C. Then string 2: F♯ falls to F, then to E.',
      description: 'Four chords, each leaning into the next, two beats each, then C rings on.' }),
  );
}
for (const v of variants.filter((x) => x.register === 'd')) {
  v.description = v.description + ' (D tuning: the same shapes, a whole step higher.)';
}

const out = ['---', 'domain: example', 'id: u11s-aloha', 'title: "Aloha ʻOe"', 'instrument: ukulele', 'bpm: 80',
  'source: "u11S · Aloha ʻOe: one lean, then another"',
  'description: "A song from 1878 in C: C, F, G7, C7 and one D7, with the island strum."',
  'variants:', ...variants.map((v) => '  - ' + JSON.stringify(v)), '---', ''].join('\n');
fs.writeFileSync(new URL('../../src/examples/u11s-aloha.md', import.meta.url), out);
console.log('u11s-aloha', variants.length, 'variants', variants.filter((v) => v.register === 'high').map((v) => `${v.label} ${v.duration}s`).join(' | '));
