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

function solo(id,p,part) {
  const high = part==='high'
  if (id==='metric') return high
    ? ['Count three silent beats at 90, then tap with the high note at 120.',
       'Keep that quicker pulse when you bring the low note back.']
    : ['Tap with the six low notes at 90 beats per minute.',
       'Count them in two groups of three. With both parts playing, the high note joins on the second group.']
  const line = p.pieces.filter(q=>q.role===(high?'home':'change')).map(q=>q.name)
  return [`Sing the ${high?'high':'low'} line. ${line.join(', ')}.`,
    high ? 'Listen for the first step down. Put both parts together and follow that step again.'
      : 'Listen for the first step up. Put both parts together and keep singing the low line.']
}

// A word that has its own example on this paper brings its own first line. The
// picture's opening names pieces that aren't there.
export function lesson(el, id, p, answered, part='both', first) {
  const [lead, ...detail] = part!=='both' ? solo(id,p,part) : answered ? [p.answer, ...p.sentences]
    : first ? [first, p.answer, ...p.sentences] : opening(id,p)
  return [el('p.read.ask',{'aria-live':'polite'},lead), detail.map(t=>el('p.read.next',{},t))]
}

// Keep one practical route in view instead of changing a fret number on
// every attack. Offer it only when the player's neck can play the line at
// the written pitch. The twelve original plates have fixed studio grips.
const routes = {
  borrowed: [1,4,8], secondary: [3,7,11], guides: [1,4], tritone: [1,4,7],
  modulation: [5,8,15,19], fourths: [0,1,2,3],
  whole: [0,1,2,3,4,5], diminished: [0,1,2,3,4,5,6,7,8]
}
export function fingering(id,p,it,part='both',fixed=false) {
  const low = part==='low'
  const ids = id==='counterpoint' ? (low?[5,6,7,8,9]:[0,1,2,3,4]) : routes[id]
  if (!ids) return ''
  const notes = ids.map(i=>p.pieces[i])
  let best
  for (let s=0; s<it.n; s++) {
    if (fixed && notes.some(n=>n.s!==s)) continue
    const frets=notes.map(n=>n.midi-it.midi[s])
    const high=Math.max(...frets)
    if (Math.min(...frets)<Math.max(it.starts[s],it.capo) || high>it.frets) continue
    // The second whole-tone collection must fit a fret higher too.
    if (id==='whole' && high===it.frets) continue
    if (!best || high<best.high) best={high,frets,string:it.n-s}
  }
  if (!best) return ''
  const {frets,string}=best
  const which = id==='counterpoint' ? (low?'the low line':'the high line')
    : id==='whole' ? 'the first ring' : id==='modulation' ? 'both changes'
    : id==='guides' ? 'the first change' : id==='fourths' ? 'the climb' : 'the line'
  const list = id==='modulation' ? frets.slice(0,2).join(' to ') + ', then ' + frets.slice(2).join(' to ')
    : frets.join(', ')
  return `Try ${which} on string ${string}. Frets ${list}.` + (frets.includes(0)?' Zero means open.':'')
}
