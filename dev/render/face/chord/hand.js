// One hand, one sound per string. In Face, f is an absolute fret even
// when a capo is fitted. On a banjo the fifth string begins at its peg.
const nut = (it, s) => Math.max(it.capo, it.starts[s])

// Allow one index barre at the lowest occupied fret. Two or more of
// those notes must be under the finger. Higher notes may sit on top
// (as in an E-shape F), but don't assume a mute or an open can be crossed.
// Return the largest number of fingertips this can save.
function saving(frets, low, high, right, style) {
  let count = 0, best = 0
  for (const f of frets) {
    if (f < low) count = 0
    else if (f === low) best = Math.max(best, ++count - 1)
  }
  // A single higher barre is another option for x35555. Limit it to
  // four neighbours ending at the last sounded string. The barre lesson
  // itself always requires an index barre at the lowest position.
  if (style !== 'barre' && high > low) {
    let s = right
    while (s >= 0 && frets[s] === high) s--
    best = Math.max(best, Math.min(4, right - s) - 1)
  }
  return best
}

// Try every assignment of these exact pitches to distinct strings, even
// when the string order differs from pitch order. A four-fret window
// shrinks to three on bass below fret 5. Open strings cost no fingers.
// No thumb, second barre or reach outside that window is assumed.
export function grip(it, notes, style = 'any') {
  if (!notes.length || notes.length > it.n || !notes.every(Number.isInteger)) return null
  if (style === 'adjacent' && notes.length !== 2) return null
  const closed = style === 'fretted' || style === 'barre'
  const options = notes.map(midi => {
    const row = []
    for (let s = 0; s < it.n; s++) {
      const f = midi - it.midi[s], first = nut(it, s)
      if (f >= first + Number(closed) && f <= it.frets) row.push({ s, f, midi })
    }
    return row
  })
  if (options.some(row => !row.length)) return null
  const hand = [], frets = Array(it.n).fill(-1) // -1 silent, 0 open, otherwise absolute
  let best = null, cost = Infinity
  function tryNote(i, low, high, fingers, left, right) {
    if (i === notes.length) {
      if (style === 'open' && fingers === i) return
      const gaps = right - left + 1 - i
      if (style === 'adjacent' && gaps) return
      const saved = saving(frets, low, high, right, style)
      if (style === 'barre' && !saved || fingers - saved > 4) return
      // Prefer neighbouring strings, a small reach and few fingers.
      // On a rising tuning, prefer a sweep that follows the voices.
      // Keep the other order available for open-string colours.
      const stretch = fingers ? high - low : 0
      const crossed = !it.reentrant && hand.some((n, j) => j && n.s < hand[j-1].s)
      const score = gaps * 5 + stretch * 2 + fingers - saved + (saved ? .75 : 0) + high * .25 + (crossed ? 4 : 0)
      if (score < cost) { best = hand.slice(); cost = score }
      return
    }
    for (const note of options[i]) {
      const { s, f } = note
      if (frets[s] !== -1) continue
      const held = f > nut(it, s)
      const lo = held ? Math.min(low, f) : low, hi = held ? Math.max(high, f) : high
      if (hi - lo > (it.family === 'bass' && lo < 5 ? 2 : 3)) continue
      hand[i] = note
      frets[s] = held ? f : 0
      tryNote(i + 1, lo, hi, fingers + Number(held), Math.min(left, s), Math.max(right, s))
      frets[s] = -1
    }
  }
  tryNote(0, Infinity, 0, 0, it.n, -1)
  return best
}

// An octave move carries every voice with it, including doublings and
// the bass. Try the original first, then the nearest possible register.
export function fit(it, notes, style = 'any') {
  if (!notes.length || notes.length > it.n || !notes.every(Number.isInteger)) return null
  const bottom = Math.min(...it.midi.map((m, s) => m + nut(it, s)))
  const top = Math.max(...it.midi) + it.frets
  const from = Math.ceil((bottom - Math.min(...notes)) / 12)
  const to = Math.floor((top - Math.max(...notes)) / 12)
  const shifts = []
  for (let k = from; k <= to; k++) shifts.push(k)
  shifts.sort((a, b) => Math.abs(a) - Math.abs(b))
  for (const k of shifts) {
    const hand = grip(it, notes.map(n => n + 12 * k), style)
    if (hand) return hand
  }
  return null
}
