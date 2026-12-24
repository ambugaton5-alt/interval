// Somewhere to begin. Original charts, one for each anchor style, and three plainer ones.
export const STARTS = [
  { id: 'shuffle', title: 'Texas shuffle in A', style: 'shuffle', bpm: 114, key: 'A mixolydian', text: '| A7 | D7 | A7 | A7 | D7 | D7 | A7 | F#m7 | B7 | E7 | A7 D7 | A7 E7 |', seed: 11 },
  { id: 'funk', title: 'Two chords in E Dorian', style: 'funk', bpm: 106, key: 'E dorian', text: '| Em7 | A13 | Em9 | A7 |', seed: 7 },
  { id: 'slowblues', title: 'Slow blues in G minor', style: 'slowblues', bpm: 58, meter: '12/8', key: 'G minor', text: '| Gm7 | Gm7 | Cm7 | Gm7 | Cm9 | Cm7 | Gm7 | Gm7 | Eb7 | D7 | Gm7 Cm7 | Gm7 D7 |', seed: 7, seconds: 160 },
  { id: 'rock', title: 'Classic rock in A', style: 'rock', bpm: 126, text: '| A | G | D | A | F#m | G | D | E |', seed: 7 },
  { id: 'grunge', title: 'Four chords, loud and quiet', style: 'grunge', bpm: 116, text: '| D | F | C | G |', seed: 7 },
  { id: 'soul68', title: 'Soul ballad in G', style: 'soul68', bpm: 58, meter: '6/8', text: '| G | Bm | C | C D | Em | Bm | Am | D |', seed: 7 },
  { id: 'neosoul', title: 'Neo-soul in C', style: 'neosoul', bpm: 84, text: '| Dm9 | G7sus4 | Cmaj9 | Am9 |', seed: 7 },
  { id: 'swing', title: 'Medium swing in F', style: 'swing', bpm: 120, key: 'F major', text: '| Gm9 | C13 | Fmaj9 | D7 | Gm9 | C13 | Fmaj9 | F6 |', seed: 7 },
  { id: 'gallop', title: 'Gallop in E minor', style: 'gallop', bpm: 154, key: 'E minor', text: '| E5 | C5 | D5 | E5 | G5 | D5 | C5 | D5 |', seed: 7 },
  { id: 'lowriff', title: 'Sevens over four in B', style: 'lowriff', bpm: 120, key: 'B phrygian', text: '| B5 | B5 | B5 | C5 |', seed: 7 },
  { id: 'bossa', title: 'Bossa in D', style: 'bossa', bpm: 132, text: '| Dmaj7 | Dmaj7 | Em7 | A7 | F#m7 | B7 | Em7 | A7 |', seed: 7 },
  { id: 'waltz', title: 'A quiet three', style: 'folk', bpm: 96, meter: '3/4', text: '| G | G/B | C | G | Em | Am7 | D7sus4 | D7 |', seed: 7 },
  { id: 'five', title: 'Five in A minor', style: 'indie', bpm: 128, meter: '5/4', text: '| Am9 | Fmaj7 | C | G/B |', seed: 7 },
];
