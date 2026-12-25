// Interval chart -> the score YuE2 performs.
// The chart comes from the app's own theory code, so it means here what it means in Jam. Only the spelling follows the model.
import { HEAD, KEYS, LENGTHS, pcOf } from './dialect.mjs';

const mod = n => ((n % 12) + 12) % 12;
const plain = s => s.replace(/♯/g, '#').replace(/♭/g, 'b');

// The model knows fifteen chord types. Everything richer keeps its core and is reported as a loss.
const CORE = {
  maj: '', min: 'm', dim: 'dim', aug: 'aug', sus2: 'sus2', sus4: 'sus4', '7': '7', maj7: 'maj7', m7: 'm7', m7b5: 'm7b5',
  '6': '6', m6: 'm6', '7sus4': '7sus4', dim7: 'dim7', mmaj7: 'm(maj7)',
  add9: '', madd9: 'm', '9': '7', m9: 'm7', maj9: 'maj7', '13': '7', '7b9': '7', '7#9': '7', maj7s11: 'maj7', '69': '6', m11: 'm7', aug7: '7',
};
const EXACT = new Set(['maj', 'min', 'dim', 'aug', 'sus2', 'sus4', '7', 'maj7', 'm7', 'm7b5', '6', 'm6', '7sus4', 'dim7', 'mmaj7']);

/** A power chord has no third, and the model needs one. Take the one the scale would give. */
export function guessedThird(root, steps) {
  const minor = steps.includes(mod(root + 3)), major = steps.includes(mod(root + 4));
  return minor && !major ? 'm' : '';
}

// Every chord name the model has ever seen: fifteen types, and only these other notes in the bass (semitones above the root).
const BASSES = { '': [2, 4, 7], m: [2, 3, 7], maj7: [4, 7, 11], m7: [3, 7, 10], '7': [4, 7, 10] };
// Chord tones as steps along the circle of fifths, used to choose between A# and Bb.
const FIFTHS = {
  '': [0, 4, 1], m: [0, -3, 1], dim: [0, -3, -6], aug: [0, 4, 8], '7': [0, 4, 1, -2], maj7: [0, 4, 1, 5], m7: [0, -3, 1, -2], dim7: [0, -3, -6, -9],
  m7b5: [0, -3, -6, -2], sus4: [0, -1, 1], sus2: [0, 2, 1], '6': [0, 4, 1, 3], m6: [0, -3, 1, 3], '7sus4': [0, -1, 1, -2], 'm(maj7)': [0, -3, 1, 5],
};
const UP = { 2: 2, 3: -3, 4: 4, 7: 1, 10: -2, 11: 5 };
const LINE = { C: 0, D: 2, E: 4, F: -1, G: 1, A: 3, B: 5 };
const linePos = name => LINE[name[0]] + 7 * ((name.match(/#/g)?.length ?? 0) - (name.slice(1).match(/b/g)?.length ?? 0));
const lineName = pos => { const sharps = Math.floor((pos + 1) / 7); return 'FCGDAEB'[mod7(pos + 1)] + (sharps > 0 ? '#'.repeat(sharps) : 'b'.repeat(-sharps)); };
const mod7 = n => ((n % 7) + 7) % 7;

/**
 * Spell a chord root the way the model's training scores were spelled (SheetSage2 report, appendix C.6):
 * try all seven letters, charge each chord tone for its distance outside the key on the circle of fifths, count the root twice.
 */
export function spell(pc, q, key) {
  const minor = key.endsWith('m');
  const low = linePos(minor ? key.slice(0, -1) : key) - (minor ? 4 : 1), high = low + 6;
  const cost = p => (p < low ? low - p : p > high ? p - high : 0);
  let best;
  for (const letter of 'CDEFGAB') {
    const root = LINE[letter] + 7 * (mod(pc - pcOf(letter) + 6) - 6);
    const total = FIFTHS[q].reduce((sum, step) => sum + cost(root + step), cost(root));
    if (!best || total < best.total) best = { root, total };
  }
  return best.root;
}

export function chordSymbol(chord, key, theory) {
  const steps = (theory.MODES[key.mode] || theory.MODES.major).steps;
  const from = plain(theory.chordName(chord, key));
  const power = chord.q === '5';
  let q = power ? guessedThird(mod(chord.root), steps) : CORE[chord.q];
  if (q == null) throw new RangeError(`No equivalent for chord type ${chord.q}`);
  let root = mod(chord.root + theory.tonicPc(key));
  let bass = chord.bass == null ? 0 : mod(chord.bass - chord.root);
  // A/G holds the same notes as A7/G, and only the second is in the vocabulary. Csus2/D is a D7sus4 in all but name.
  if (q === '' && bass === 10) q = '7';
  if (q === 'sus2' && bass === 2) [root, q, bass] = [mod(root + 2), '7sus4', 0];
  // Some bass notes only exist under a plainer chord. The bass matters more than the colour, so give up the colour first, and the bass last.
  let simpler = '';
  if (bass && !BASSES[q]?.includes(bass)) {
    const plainer = ['m', 'm6', 'm7', 'm(maj7)', 'dim', 'm7b5', 'dim7'].includes(q) ? 'm' : '';
    if (BASSES[plainer].includes(bass)) [q, simpler] = [plainer, 'colour dropped'];
    else [bass, simpler] = [0, 'bass dropped'];
  }
  const at = spell(root, q, keyField(key, theory));
  const symbol = lineName(at) + q + (bass ? '/' + lineName(at + UP[bass]) : '');
  return { symbol, from, loss: power ? 'third guessed' : simpler || (EXACT.has(chord.q) ? '' : 'colour dropped'), power };
}

// The model's training scores use one name per key, so G flat major always reads as F sharp.
const ONE_NAME = { Gb: 'F#', Cb: 'B', 'C#': 'Db', Ebm: 'D#m', Abm: 'G#m', 'A#m': 'Bbm' };

/** The dialect only has major and minor keys. A mode keeps its tonic and takes the nearer of the two. */
export function keyField(key, theory) {
  const minor = (theory.MODES[key.mode] || theory.MODES.major).steps.includes(3);
  const name = plain(key.tonic) + (minor ? 'm' : '');
  const same = KEYS.has(name) ? name : [...KEYS].find(k => k.endsWith('m') === minor && pcOf(minor ? k.slice(0, -1) : k) === pcOf(plain(key.tonic)));
  if (!same) throw new RangeError('No key for ' + name);
  return ONE_NAME[same] ?? same;
}

/** In instrumental mode the engine keeps six section names and silently drops the rest, so everything lands on one of them. */
export function sectionLabel(name, energy = 3) {
  const s = name.toLowerCase();
  if (/pre-?chorus/.test(s)) return 'pre-chorus';
  if (/chorus|climax/.test(s)) return 'chorus';
  if (/verse/.test(s)) return 'verse';
  if (/intro|kick-off/.test(s)) return 'intro';
  if (/outro|coda|\btag\b|fade|\bend\b|last hit|afterglow|vamp and out/.test(s)) return 'outro';
  if (/bridge|middle eight|solo|break\b|breakdown|interlude|\bair\b|\bdrop\b|\bstop\b|stop-start/.test(s)) return 'bridge';
  return energy >= 4 ? 'chorus' : 'verse';
}

/** One length as the fewest rests the dialect allows: 28 units is z24z4. */
export function rests(units) {
  let out = '';
  for (const n of LENGTHS) while (units >= n) { out += 'z' + (n === 1 ? '' : n); units -= n; }
  return out;
}

export function toScore(chart, theory) {
  const { n, d } = chart.meter;
  const L = 32;
  const barUnits = n * L / d;
  if (!Number.isInteger(barUnits)) throw new RangeError(`${chart.id}: ${n}/${d} does not fit the note grid`);
  const lines = ['X:1', 'T:', `M:${n}/${d}`, `L:1/${L}`, `Q:1/4=${Math.round(chart.bpm)}`, ...HEAD, `K:${keyField(chart.key, theory)}`];
  const losses = [], power = [];
  let bar = 0, held = null, said = null;
  for (const section of chart.sections) {
    const label = sectionLabel(section.name, section.energy);
    if (label !== said) lines.push('% ' + (said = label));
    for (let i = 0; i < section.bars.length; i += 4) {
      const cells = section.bars.slice(i, i + 4).map(chords => {
        const here = chords.map(c => (held = c ?? held));
        if (here.some(c => !c)) throw new RangeError(`${chart.id}: bar ${bar + 1} has no chord`);
        const share = barUnits / here.length;
        if (!Number.isInteger(share)) throw new RangeError(`${chart.id}: bar ${bar + 1} splits unevenly`);
        const cell = here.map(c => {
          const s = chordSymbol(c, chart.key, theory);
          if (s.loss) losses.push({ bar: bar + 1, from: s.from, to: s.symbol, why: s.loss });
          power.push(s.power);
          return `"${s.symbol}"${rests(share)}`;
        }).join('');
        bar++;
        return cell;
      });
      lines.push('V: Vocal', cells.join('|') + '|', 'V: Ins', (cells.length === 1 ? 'Z' : 'Z' + cells.length) + '|');
    }
  }
  return { abc: lines.join('\n') + '\n', losses, power, bars: bar, drift: Math.round(chart.bpm) / chart.bpm - 1 };
}
