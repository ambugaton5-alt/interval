// An invitation to follow one voice in the worked example. Read the spelling
// off the paper, whose piece numbers stay the same when the key changes.
// After a question the score's own answer makes sense again.
export function opening(id, p) {
  const n = i => p.pieces[i].name
  const more = p.sentences
  switch (id) {
    case 'cadences':
      return [`Sing ${n(3)} up to ${n(7)} with the top note of the first and last endings.`, ...more]
    case 'guides':
      return [`Follow ${n(1)} down to ${n(4)} as ${n(0)}m7 gives way to ${n(3)}7.`, ...more]
    case 'secondary':
      return [`Follow the top note from ${n(3)} to ${n(7)} to ${n(11)}. Each step takes one fret.`, ...more]
    case 'borrowed':
      return [`Follow ${n(1)} down to ${n(4)}, then ${n(8)}. Play ${n(0)}, ${n(3)}m and ${n(6)}.`,
        more[0], `Now sing the high ${n(2)} through all three chords.`]
    case 'tritone':
      return [`Hum the middle note through ${n(0)}7 and ${n(3)}7. Both upper notes stay put and trade jobs.`, ...more]
    case 'bass':
      return [`Hum ${n(0)}, ${n(1)}, ${n(2)}, ${n(3)}. Listen for that same bass line under the last four chords.`, ...more]
    case 'pedal':
      return [`Hum a steady ${n(3)} through all four chords. Listen for the rub on the third chord.`, ...more]
    case 'minors':
      return [`Sing the top two scales. Hold their last notes, ${n(7)} and ${n(15)}.`,
        `Both scales use the same seven notes. The sixth note of ${n(8)} major becomes home in ${n(0)} natural minor.`, ...more.slice(1)]
    case 'motif':
      return [`Hum the first four notes. Play them two frets higher, starting on ${n(4)}.`,
        'That’s a sequence. The rhythm stays the same.', ...more.slice(1)]
    case 'target':
      return [`Listen for the high ${n(0)} at each landing. The last time, ${n(9)} and ${n(10)} lead in from opposite sides.`, ...more]
    case 'form':
      return [`Sing ${n(0)} and ${n(1)} on the top row. Join in each time that pair returns.`,
        'Each pair stands for a section. The last A in AABA brings the opening back. Listen for where the second row stops.', ...more.slice(1)]
    case 'overtones':
      return ['Listen for a flutter in the second pair, where the notes are just one fret apart.',
        'The first pair is a perfect fifth. On ideal strings, the lower string’s third harmonic almost meets the upper string’s second.', ...more]
    case 'modulation':
      return [`Follow ${n(5)} down to ${n(8)}, then ${n(15)} up to ${n(19)}. Listen for that last rise twice.`, ...more]
    case 'mediants':
      return [`Hum ${n(1)} through both chords. It’s the third of ${n(0)} major, then the root of ${n(1)} major.`, ...more]
    case 'fourths':
      return [`Sing ${n(0)}, ${n(1)} and ${n(2)}. Listen for the same jump twice.`, ...more]
    case 'diminished':
      return [`Climb one fret from ${n(0)} to ${n(1)}, then two more to ${n(2)}.`,
        `Repeat that pair of steps three more times on one string. You reach ${n(8)} again an octave up.`, ...more.slice(1)]
    case 'whole':
      return [`Play ${n(0)} up to ${n(1)} on one string. Climb two frets at a time until you have six notes.`,
        'Move that shape up one fret and every note changes.', ...more.slice(1)]
    case 'upper':
      return [`Sing ${n(1)}, the third of ${n(0)} major. Hear it become the sharp eleventh over ${n(3)}7.`, ...more]
    case 'counterpoint':
      return [`Follow the high line down from ${n(0)} to ${n(1)} while the low line climbs from ${n(5)} to ${n(6)}.`, ...more]
    case 'metric':
      return ['Count three low notes. Then tap with the high notes all the way to the end.',
        'Four high notes fit in the time of three low ones. Each high note comes three sixteenths after the last.', ...more.slice(1)]
  }
}

// A word that has its own example on this paper brings its own first line. The
// picture's opening names pieces that aren't there.
export function lesson(el, id, p, answered, first) {
  const [lead, ...detail] = answered ? [p.answer, ...p.sentences]
    : first ? [first, p.answer, ...p.sentences] : opening(id,p)
  return [el('p.read.ask',{'aria-live':'polite'},lead), detail.map(t=>el('p.read.next',{},t))]
}
