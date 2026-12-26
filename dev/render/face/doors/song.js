// Read the borrowed neck before the idea changes anything. Preserve accidental
// spelling and the entire symbol for the band, including a slash bass.
import { ascii, show, makeKey, chordOf } from '../kit.js';
import { read } from '../view-chords.js';
import { boxes } from '../view-neck.js';
import { scene, clean, instrument } from '../model.js';
import { fits } from '../changes.js';

export const modes = [
  'major',
  'minor',
  'dorian',
  'phrygian',
  'lydian',
  'mixolydian',
  'locrian',
  'harmonicMinor',
  'phrygianDominant',
  'minorPentatonic'
];
export const symbolFor = (tonic, scale) => {
  const c = chordOf(makeKey(tonic, scale), 0);
  return tonic.replace('s', '#') + c.symbol.replace('°', 'dim');
};
export function source(st, song = [], o = {}) {
  const key = makeKey(st.tonic, st.scale),
    on = st.tab === 'chords' ? st.symbol : st.over;
  const c = chordOf(key, st.deg, st.sevenths);
  const at = ascii(c.root).replace('s', '#') + c.symbol.replace('°', 'dim').replace('♭', 'b').replace('+', 'aug');
  const playing = song.length || st.pos != null;
  const symbol = o.symbol || on || (playing || st.tab === 'chords' ? at : symbolFor(o.tonic || st.tonic, o.scale || st.scale));
  const chart = song.find((x) => x.symbol === symbol);
  const name = o.chartName ?? chart?.name;
  const bass = name?.match(/\/[A-G][♭♯#b]?$/u)?.[0];
  const playSymbol = bass && !read(symbol)?.bass ? symbol + bass.replace('♯', '#').replace('♭', 'b') : symbol;
  const chord = read(playSymbol);
  if (!chord) return { symbol, problem: 'I can’t read this chord here.' };
  const tonic = ascii(chord.root);
  const choices = modes.filter((id) => {
    const k = makeKey(tonic, id);
    return chord.tones.every((t) => k.has(t.pc)) && (!chord.bass || k.has(chord.bass.pc));
  });
  const match = choices.find((id) => {
    const k = makeKey(tonic, id);
    return k.degrees.length === key.degrees.length && k.degrees.every((d) => key.has(d.pc));
  });
  const fitting = fits(key, playSymbol)?.id;
  const scale = choices.includes(o.scale) ? o.scale : (match ?? (choices.includes(fitting) ? fitting : choices[0]));
  if (!scale) return { symbol, tonic, chord, problem: 'None of these scales holds the whole chord.' };
  const inBox = st.box == null || !['neck', 'boxes'].includes(st.tab) ? null : boxes(st)[st.box];
  const shown = !o.symbol && st.tab === 'chords' && ['book', 'shapes'].includes(st.view);
  const gripOf = (s) => scene(s).notes.filter((p) => p.solid && !p.dim);
  const book = () => gripOf(clean({ ...st, tab: 'chords', view: 'book', symbol, grip: 0, shape: null, box: null }));
  const grip = o.grip ?? (o.from != null || inBox ? [] : shown ? gripOf(st) : (chart?.notes ?? (playing || on ? book() : [])));
  const from = o.from ?? inBox?.from ?? st.from ?? undefined;
  const inst = instrument(st),
    held = new Set(grip.map((p) => (inst.midi[p.s] + p.f) % 12));
  const weight = (t) => (held.has(t.pc) ? 10 : 0) + ({ R: 5, 3: 4, '♭3': 4, '♭7': 3, 7: 3, 5: 2 }[t.role] ?? 1);
  const tones =
    chord.tones.length < 3
      ? chordOf(makeKey(tonic, scale), 0).tones
      : chord.tones.length === 3
        ? chord.tones
        : [...chord.tones].sort((a, b) => weight(b) - weight(a)).slice(0, 3);
  const extra = chord.tones.filter((t) => !tones.some((a) => a.pc === t.pc));
  const note =
    chord.tones.length < 3
      ? 'The chord has no third. Try the third from this scale.'
      : extra.length
        ? 'The band keeps ' + extra.map((t) => t.name).join(' and ') + ' in the chord. Here are three of its notes.'
        : '';
  const different = tones.find((t) => t.name !== show(makeKey(tonic, scale).byPc.get(t.pc).sp));
  const problem = different
    ? `The chord calls it ${different.name}. In the scale it’s ${show(makeKey(tonic, scale).byPc.get(different.pc).sp)}.`
    : '';
  return { symbol, playSymbol, tonic, scale, tones, choices, grip, from, chord, note, problem };
}
