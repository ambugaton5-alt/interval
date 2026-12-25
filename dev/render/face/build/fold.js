import { low, mod, playable } from '../kit.js'

// Each column is a pitch, including its octave. A string may start above
// its neighbour, as on the ukulele, or halfway up the neck, as on a banjo.
function fold(it, straight) {
  const columns = straight.map(({ midi }) => it.midi.flatMap((open, s) => {
    const f = midi - open
    return playable(it, s, f) ? [{ s, f, midi }] : []
  }))
  const free = p => p.f === low(it, p.s)
  const full = straight.at(-1).f - straight.find(p => !free(p)).f + 1
  // Start with one position. Only ask for a shift when no four consecutive
  // frets will do. Open strings cost no reach, including those at the capo.
  for (let width = 4; width < full; width++) {
    let best
    for (let from = it.capo + 1; from + width - 1 <= it.frets; from++) {
      const choices = columns.map(list => list.filter(p => free(p) || (p.f >= from && p.f < from + width)))
      if (choices.some(list => !list.length)) continue
      // Of the few ways through this position, prefer keeping the first
      // note, crossing to a neighbour and leaving the short drone alone.
      const path = []
      function visit(cost) {
        if (best && cost >= best.cost) return
        if (path.length === choices.length) {
          const n = new Set(path.map(p => p.s)).size
          if (n >= 2 && n <= 4) best = { box: path.slice(), width, cost }
          return
        }
        const before = path.at(-1)
        for (const p of choices[path.length]) {
          const move = before ? Math.abs(p.s - before.s) : Number(p.s !== straight[0].s)
          const extra = Number(!!it.starts[p.s]) + Number(before?.s > p.s) +
            Number(free(p) && (!!before || from > p.f + 2))
          path.push(p)
          visit(cost + move + extra)
          path.pop()
        }
      }
      visit(0)
    }
    if (best) return best
  }
}

// One full octave per eligible string. Compare both registers when the
// same string has room for two. A short neck may have none at this capo.
export function routes(it, key) {
  const steps = [...key.degrees.map(d => d.step), 12]
  const order = (a, b) => a.width - b.width || a.cost - b.cost || a.straight[0].f - b.straight[0].f
  const result = []
  for (let s = 0; s < it.n; s++) {
    const start = low(it, s), first = start + mod(key.tpc - it.midi[s] - start, 12)
    let best
    for (let home = first; home + 12 <= it.frets; home += 12) {
      const straight = steps.map(d => ({ s, f: home + d, midi: it.midi[s] + home + d }))
      const across = fold(it, straight)
      if (!across) continue
      const route = { straight, ...across }
      if (!best || order(route, best) < 0) best = route
    }
    if (best) result.push(best)
  }
  return result.sort(order).map(({ straight, box }) => ({ straight, box }))
}
