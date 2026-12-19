// The music. Beats count from 0 inside a bar of four. Pitches are sounding MIDI numbers.
// Contacts are [string, fret], string 1 the thinnest, standard tuning.
'use strict';
const Score = (() => {
  const OPEN = {1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40};
  const FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const name = midi => FLAT[(midi % 12 + 12) % 12];
  const at = (s, f) => OPEN[s] + f;

  // frets and fingers run from string 6 to string 1.
  const chords = {
    C:  {sym: 'C',  say: 'C major', fn: 'I',  root: 'C', tones: ['C', 'E', 'G'],  frets: 'x32010', fingers: 'x32x1x', keys: [52, 55, 60]},
    G:  {sym: 'G',  say: 'G major', fn: 'V',  root: 'G', tones: ['G', 'B', 'D'],  frets: '320003', fingers: '21xxx3', keys: [50, 55, 59]},
    Am: {sym: 'Am', say: 'A minor', fn: 'vi', root: 'A', tones: ['A', 'C', 'E'],  frets: 'x02210', fingers: 'xx231x', keys: [52, 57, 60]},
    F:  {sym: 'F',  say: 'F major', fn: 'IV', root: 'F', tones: ['F', 'A', 'C'],  frets: 'xx3211', fingers: 'xx3211', barre: [2, 1], keys: [53, 57, 60]},
    Fm: {sym: 'Fm', say: 'F minor', fn: 'iv', root: 'F', tones: ['F', 'A♭', 'C'], frets: 'xx3111', fingers: 'xx3111', barre: [3, 1], keys: [53, 56, 60], colour: 'A♭'}
  };
  const contacts = (ch, size = 4) => {
    const all = [...chords[ch].frets].map((f, i) => [6 - i, f]).filter(([, f]) => f !== 'x').map(([s, f]) => [s, +f]);
    if (size === 1) return all.filter(([s]) => s === 3);
    if (size === 3) return all.filter(([s]) => s >= 2 && s <= 4);
    return all;
  };
  const scale = ch => ch === 'Fm' ? ['C', 'D', 'E', 'F', 'G', 'A♭', 'B'] : ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  // The falling line, in both places it lies under the hand.
  const LINE = {3: {A: 2, 'A♭': 1, G: 0}, 1: {A: 5, 'A♭': 4, G: 3}};

  const E = (p, t, d, n, v) => ({p, t, d, n, v});
  const D = (lane, hits) => hits.map(([t, v]) => ({p: 'drums', lane, t, v}));
  const chord = (t, d, notes, v) => notes.map((n, i) => ({p: 'keys', t, d, n, v: v * (i === notes.length - 1 ? 1 : .86), roll: i * .011}));
  const chop = (t, pairs, v) => pairs.map(([s, f], i) => ({p: 'guitar', t, d: .2, s, f, v, roll: i * .007}));

  // Six written calls. Beat 0 is the downbeat of C, beat 16 the next one.
  // Every call waits until after beat 1, so the previous landing on G is heard.
  const calls = [
    {id: 'beat', name: 'On the beat', hint: 'A for a bar, A♭ for a bar, G on one.',
      notes: [[1.5, .4, 64, .52], [2, 1.3, 67, .6], [5.5, .4, 72, .56], [6, .9, 71, .52], [8, 2.6, 69, .7], [11, .7, 72, .54], [12, 3.1, 68, .72], [16, 1.6, 67, .66]]},
    {id: 'late', name: 'Late', hint: 'Every note an eighth behind the beat.',
      notes: [[2, .4, 64, .52], [2.5, 1.1, 67, .58], [6, .4, 72, .54], [6.5, 1, 71, .5], [8.5, 2.6, 69, .7], [12.5, 2.7, 68, .72], [16.5, 1.4, 67, .66]]},
    {id: 'rest', name: 'Rest first', hint: 'A♭, then two beats of nothing, then G.',
      notes: [[1.5, 1, 67, .58], [5, .4, 69, .5], [5.5, 1.2, 72, .58], [8, 1.3, 69, .68], [10, .4, 72, .54], [10.5, 1.2, 69, .6], [12, 1.4, 68, .72], [16, 1.6, 67, .68]]},
    {id: 'below', name: 'From below', hint: 'Fall past G to F, then step up.',
      notes: [[1.5, .4, 64, .5], [2, 1, 67, .56], [6, 1.4, 69, .56], [8, 1.8, 69, .68], [10.5, .9, 72, .54], [12, 1.4, 68, .72], [14, 1.5, 65, .6], [16, 1.6, 67, .68]]},
    {id: 'around', name: 'Around G', hint: 'One note above, one below, then G.',
      notes: [[2, .4, 67, .54], [2.5, .9, 64, .5], [5.5, 1.6, 72, .56], [8, 2.2, 69, .68], [12, 1.2, 68, .72], [14.5, .45, 68, .6], [15, .8, 65, .58], [16, 1.6, 67, .68]]},
    {id: 'under', name: 'Under C', hint: 'Hold C on top while the line falls beneath it.',
      notes: [[2, 1.4, 67, .54], [2, 1.4, 72, .5], [6, 1.5, 69, .54], [6, 1.5, 72, .5], [8, 3.2, 69, .66], [8, 3.2, 72, .54], [12, 3.2, 68, .7], [12, 3.2, 72, .54], [16, 1.8, 67, .66], [16, 1.8, 72, .5]]}
  ];
  // The same six ideas on the guitar, over F and Fm, landing on C. Beat 0 is the downbeat of F.
  const ideas = {
    beat:   [[0, 3.6, 3, 2], [4, 3.6, 3, 1], [8, 2.5, 3, 0]],
    late:   [[.5, 3.2, 3, 2], [4.5, 3.2, 3, 1], [8.5, 2.5, 3, 0]],
    rest:   [[0, 2.8, 3, 2], [4, 1.5, 3, 1], [8, 2.5, 3, 0]],
    below:  [[0, 3.4, 3, 2], [4, 1.8, 3, 1], [6, 1.7, 4, 3], [8, 2.5, 3, 0]],
    around: [[0, 3.4, 3, 2], [4, 2, 3, 1], [6.5, .45, 3, 1], [7, .9, 4, 3], [8, 2.5, 3, 0]],
    under:  [[0, 3.8, 3, 2], [0, 3.8, 2, 1], [4, 3.8, 3, 1], [4, 3.8, 2, 1], [8, 2.5, 3, 0], [8, 2.5, 2, 1]]
  };

  // Major to minor. House rule: from bar 2 to the landing nobody but the line plays G,
  // and the bass never plays A or A♭ under F or Fm. C stays on top of the keys.
  function minorBand(bar, pass, o) {
    const ch = ['C', 'Am', 'F', 'Fm'][bar], keys = chords[ch].keys, alt = pass % 2, out = [];
    out.push(...[
      () => [E('bass', 0, 1.3, 36, .74), E('bass', 1.75, .22, 36, .46), E('bass', 2.5, .8, 40, .56), E('bass', 3.5, .42, 35, .6)],
      () => [E('bass', 0, 1.3, 33, .72), E('bass', 1.75, .22, 33, .44), E('bass', 2.5, .8, alt ? 40 : 36, .56), E('bass', 3.5, .42, 28, .58)],
      () => [E('bass', 0, 1.6, 29, .74), E('bass', 2.5, .7, 36, .56), E('bass', 3.5, .3, 29, .48)],
      () => [E('bass', 0, 1.9, 29, .72), E('bass', 2.5, .6, 36, .5), E('bass', 3.5, .42, 35, .6)]
    ][bar]());
    if (bar === 3) out.push(...chord(0, 2.9, keys, .44));
    else if (bar % 2) out.push(...chord(0, 2.1, keys, .44), ...chord(2.75, .9, keys.slice(1), .33));
    else out.push(...chord(0, 1.4, keys, .46), ...chord(2.5, 1.1, keys.slice(1), .35));
    const top = bar < 2 ? [[2, 1], [1, 0]] : [[2, 1], [1, 1]];
    out.push(...chop(1.5, top, .4));
    if (bar !== 3) out.push(...chop(alt ? 3.25 : 2.75, top, .33));
    out.push(...D('K', [[[0, .74], [2.5, .6]], [[0, .72], [.75, .42], [2.5, .62]], [[0, .74], [1.75, .4], [2.5, .6]], [[0, .72], [2.5, .55]]][bar]));
    out.push(...D('S', [[1, .5], [3, .54]]));
    out.push(...D('S', [[[2.25, .17]], [[1.75, .18], [3.75, .2]], [[2.25, .17]], []][bar]));
    out.push(...D('H', bar === 3 ? [[0, .42], [.5, .28], [1, .38], [1.5, .27], [2, .4], [2.5, .26]]
      : [[0, .42], [.5, .28], [.75, .16], [1, .38], [1.5, .28], [2, .42], [2.5, .28], [2.75, .16], [3, .38], [3.5, .3]]));
    if (bar === 1 && alt) out.push(...D('O', [[3.5, .26]]).map(e => ({...e, d: .5})));
    return out;
  }
  // Clear Morning. E rings from Am into F. When F becomes Fm it lets go an eighth early and F takes its place.
  function morningBand(bar, pass, o) {
    const ch = ['C', 'G', 'Am', o.minor ? 'Fm' : 'F'][bar], keys = chords[ch].keys, root = {C: 36, G: 31, Am: 33, F: 29, Fm: 29}[ch];
    const out = [E('bass', 0, 2.3, root, .74), E('bass', 2.5, 1, root, .5), ...chord(0, 3.7, keys, .42)];
    if (bar === 2) out.push(o.minor ? E('keys', 0, 3.4, 64, .42) : E('keys', 0, 7.7, 64, .42));
    if (bar === 3 && o.minor) out.push(E('keys', 0, 3.6, 65, .38));
    if (bar === 3) out.push({...E('bass', 3.5, .16, 35, .5)});
    const pair = {C: [[2, 1], [1, 0]], G: [[3, 0], [2, 0]], Am: [[2, 1], [1, 0]], F: [[2, 1], [1, 1]], Fm: [[2, 1], [1, 1]]}[ch];
    out.push(...chop(1.5, pair, .42), ...chop(2.5, pair, .34));
    out.push(...D('K', [[0, .72], [2.5, .52]]), ...D('X', [[1, .5], [3, .55]]),
      ...D('H', [[0, .34], [.5, .24], [1, .32], [1.5, .24], [2, .34], [2.5, .24], [3, .32], ...(bar === 3 ? [] : [[3.5, .26]])]));
    return out;
  }
  const songs = {
    minor:   {id: 'minor', title: 'Major to minor', bpm: 76, swing: .58, form: () => ['C', 'Am', 'F', 'Fm'], band: minorBand, line: ['G', null, 'A', 'A♭']},
    morning: {id: 'morning', title: 'Clear Morning', bpm: 92, swing: .52, form: o => ['C', 'G', 'Am', o.minor ? 'Fm' : 'F'], band: morningBand, line: ['G', null, 'A', 'A♭']}
  };
  return {OPEN, name, at, chords, contacts, scale, LINE, calls, ideas, songs, E};
})();
if (typeof module !== 'undefined') module.exports = Score;
