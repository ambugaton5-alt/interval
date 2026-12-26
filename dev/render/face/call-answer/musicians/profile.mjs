// Run from the repository root. Report counts only, never individual phrases.
// GuitarSet, Xi, Bittner, Pauwels, Ye and Bello, ISMIR 2018, CC BY 4.0.
// https://zenodo.org/records/3371780 · https://creativecommons.org/licenses/by/4.0/
// The five maps were prepared by dev/tools/make_gs.py.txt. Four of six
// players per style. The pickup map repeats the rock performances, so skip it.
import { readFileSync } from 'node:fs'

const bins = n => Array(n).fill(0)
const size = iv => {
  const d = Math.abs(iv)
  return d === 0 ? 0 : d <= 2 ? 1 : d <= 4 ? 2 : d <= 7 ? 3 : 4
}
const median = values => {
  const s = values.sort((a,b) => a - b)
  return +((s[s.length >> 1] + s[(s.length - 1) >> 1]) / 2).toFixed(3)
}

// Keep the top of each 45 ms attack cluster and its release.
function top(notes) {
  const line = []
  for (const [t,d,pitch] of notes) {
    const last = line.at(-1), m = Math.round(pitch)
    if (last && t - last.t < .045) {
      if (m > last.m) Object.assign(last, { m, d: t + d - last.t })
    } else line.push({ t, d, m })
  }
  return line
}

// Disjoint histories. A run ends in at least two steps the same way.
// Columns give a repeat, four sizes continuing, then four turning back.
// After a repeat, which has no direction, count up and down respectively.
// The four sizes in semitones are 1–2, 3–4, 5–7 and 8 or more.
const table = () => ({ repeat: bins(9), step: bins(9), run: bins(9), skip: bins(9), leap: bins(9) })
const motions = table(), players = new Map()
function history(earlier, last) {
  if (!last) return 'repeat'
  if (size(last) === 1) return earlier * last > 0 && size(earlier) === 1 ? 'run' : 'step'
  return size(last) === 2 ? 'skip' : 'leap'
}

const styles = {}
for (const style of ['jazz', 'funk', 'rock', 'bossa', 'songwriter']) {
  const { ex } = JSON.parse(readFileSync('inst/gs-' + style + '.json', 'utf8'))
  const intervals = bins(5), gates = [], gaps = []
  let count = 0
  for (const { notes, spb, player } of ex) {
    if (!players.has(player)) players.set(player, table())
    count += notes.length
    const line = top(notes)
    let earlier, last
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i], dt = b.t - a.t
      // A long separation or a rest starts a new gesture. Never look
      // through it when asking whether the next note changes direction.
      if (dt > 1.25 * spb || dt - a.d > .4 * spb) {
        earlier = last = undefined
        continue
      }
      const iv = b.m - a.m
      intervals[size(iv)]++
      if (last != null) {
        const column = size(iv) + (iv * (last || 1) < 0 ? 4 : 0)
        const row = history(earlier, last)
        motions[row][column]++
        players.get(player)[row][column]++
      }
      gates.push(Math.min(1, a.d / dt))
      gaps.push(dt / spb)
      earlier = last
      last = iv
    }
  }
  styles[style] = { takes: ex.length, notes: count, intervals, gate: median(gates), beats: median(gaps) }
}
console.log(JSON.stringify({ styles, motions }))

// Hold out every performance by one player, rotating through all six.
// Compare predicting the next joint motion from the history row with
// using one distribution for all rows. Smooth each cell by one count.
if (process.argv.includes('--check')) {
  const rows = Object.keys(motions)
  const sum = a => a.reduce((x,y) => x+y, 0)
  const tally = (a,b) => a.map((n,i) => n + b[i])
  const scores = []
  let total = 0, bits = 0, merged = 0
  for (const test of players.values()) {
    const train = {}
    for (const r of rows) train[r] = motions[r].map((n,i) => n - test[r][i])
    const pooled = rows.map(r => train[r]).reduce(tally)
    const steps = tally(train.step, train.run)
    const log = (a,i) => Math.log2((a[i] + 1) / (sum(a) + a.length))
    let gain = 0, pairs = 0
    for (const r of rows) test[r].forEach((n,i) => {
      gain += n * (log(train[r],i) - log(pooled,i))
      if (r === 'step' || r === 'run') merged += n * (log(steps,i) - log(train[r],i))
      pairs += n
    })
    scores.push(gain / pairs)
    total += pairs
    bits += gain
  }
  console.log({ folds: scores.length, total, gainBitsPerTransition: bits / total,
    minimum: Math.min(...scores), maximum: Math.max(...scores), gainMergingSteps: merged / total })
}
