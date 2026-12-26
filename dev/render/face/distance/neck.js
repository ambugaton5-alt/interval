// The neck uses absolute fret numbers. On a banjo the open fifth is at
// its peg, even when a capo sits lower down the neck.
const first = (it, s) => Math.max(it.starts[s], it.capo)
const note = (it, s, f) => ({ s, f, midi: it.midi[s] + f })
const open = (it, n) => n.f === first(it, n.s)
const valid = steps => Number.isInteger(steps) && steps >= 0 && steps <= 24
const playable = (it, a, b) => open(it,a) || open(it,b) ||
  Math.abs(a.f - b.f) <= (it.family === 'bass' && Math.min(a.f,b.f) < 5 ? 2 : 3)

// Find the closest practical shape for the two pitches. A pair that
// takes a position change is still useful for playing one note at a time.
// Pinning a note fixes its octave *and* string, even on a re-entrant neck.
export function locate(it, firstPc, steps, anchor) {
  if (!valid(steps)) return null
  let best = null, cost = Infinity
  for (let s = 0; s < it.n; s++) {
    if (anchor && s !== anchor.s) continue
    for (let f = first(it,s); f <= it.frets; f++) {
      const midi = it.midi[s] + f
      if (midi % 12 !== firstPc || anchor && (f !== anchor.f || midi !== anchor.midi)) continue
      const a = note(it,s,f)
      for (let t = 0; t < it.n; t++) {
        const end = midi + steps - it.midi[t]
        if (t === s || end < first(it,t) || end > it.frets) continue
        const b = note(it,t,end), hand = playable(it,a,b)
        const score = 4 * Math.abs(t-s) + 2 * Math.abs(f-end) + Math.abs(f - 5 - it.capo) * .35
        if (!best || hand && !best.hand || hand === best.hand && score < cost) {
          best = { notes:[a,b], hand }
          cost = score
        }
      }
    }
  }
  return best
}

// Each string pair has one tuning gap at any shared fret. Sort the two
// strings by sounding pitch there (high G and short fifth can come first
// physically). The rest of the distance has to come from the fingers.
export function shapes(it, steps) {
  if (!valid(steps)) return []
  const rows = []
  for (let i = 1; i < it.n; i++) {
    const [s,t] = it.midi[i-1] <= it.midi[i] ? [i-1,i] : [i,i-1]
    const gap = it.midi[t] - it.midi[s], shift = steps - gap
    const row = []
    for (let f = Math.max(first(it,s), first(it,t) - shift); f <= Math.min(it.frets, it.frets - shift); f++) {
      const a = note(it,s,f), b = note(it,t,f+shift)
      if (playable(it,a,b)) row.push({ notes:[a,b], gap, shift })
    }
    if (row.length) rows.push(row)
  }
  // Pick a starting fret shared by as many movable shapes as possible.
  const movable = h => h.notes.every(n => !open(it,n))
  const support = Array(it.frets + 1).fill(0)
  for (const row of rows) for (const h of row) if (movable(h)) support[h.notes[0].f]++
  const near = f => Math.abs(f - it.capo - 5)
  const base = support.reduce((a,v,f) => v > support[a] || v === support[a] && near(f) < near(a) ? f : a, 0)

  // Only neighbouring pairs can touch. Keep the best chain ending at
  // each choice so a later pair isn't blocked by an earlier choice.
  // Forced opens can share a note on a re-entrant instrument.
  const touches = (x,y) => x?.notes.some(a => y.notes.some(b => a.s === b.s && a.f === b.f))
  let paths = [{ list:[], cost:0 }]
  for (const row of rows) {
    paths = row.map(h => {
      const distance = Math.abs(h.notes[0].f - base)
      const own = (movable(h) ? 0 : 500) + (distance ? 40 + distance : 0)
      let choice, cost = Infinity
      for (const path of paths) {
        const score = path.cost + own + (touches(path.list.at(-1),h) ? 5000 : 0)
        if (score < cost) { cost = score; choice = path }
      }
      return { list:[...choice.list,h], cost }
    })
  }
  return paths.sort((a,b) => a.cost - b.cost)[0].list
}
