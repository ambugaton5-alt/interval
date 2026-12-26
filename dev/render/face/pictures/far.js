// Each plate is a pure score, in the same coordinates and time as plate.js.
// Leave the original twelve and their player untouched.
import { modulation, mediants, upper } from './remote.js'
import { diminished, whole, fourths } from './symmetry.js'
import { counterpoint, metric } from './time.js'

export const far = { modulation, mediants, fourths, diminished, whole, upper, counterpoint, metric }
const fields = {
  modulation: ['Scales and keys', ['modulation','tonicisation'], 'pivot chord change key'],
  mediants: ['Harmony', ['third','common-tone','triad'], 'chromatic mediants film music major minor'],
  fourths: ['Harmony', ['perfect-fourth','chord'], 'quartal harmony fourths'],
  diminished: ['Scales and keys', ['diminished-scale','diminished-seventh'], 'octatonic half whole'],
  whole: ['Scales and keys', ['whole-tone-scale','whole-tone'], 'whole tone augmented'],
  upper: ['Harmony', ['extension','dominant-seventh'], 'upper structures triad sharp eleven'],
  counterpoint: ['Melody and form', ['melody','voice-leading'], 'counterpoint polyphony contrary motion independent lines'],
  metric: ['Rhythm', ['tempo','subdivision','dotted-note','polyrhythm'], 'metric modulation tempo dotted eighth']
}
export const entries = Object.entries(fields).map(([id,[subject,terms,words]]) => {
  const p = far[id]()
  return { id, name: p.title, subject, terms, words, ask: p.question }
})

export function answerId(id, p) {
  if (id === 'metric') return p.pieces.find(q => q.t === 4).id
  if (id === 'counterpoint') return 1
  return p.answerId
}

// The three answers sit in identical type. The key can change their order.
// No paper position, clay, light or note on the neck points to the answer.
export function choices(id, p) {
  const a = answerId(id,p), correct = p.pieces[a]
  let list
  if (id === 'metric') list = ['The high note','The low note','Neither']
  else if (id === 'counterpoint') list = ['Opposite ways','The same way','One stays still']
  else {
    const other = { whole:[6,7], diminished:[1,3], fourths:[1,3] }[id]
    const pool = other ? other.map(i=>p.pieces[i]) : id==='modulation' ?
      p.pieces.filter(q=>q.t===correct.t) : p.pieces
    list = [...new Set([correct.name,...pool.map(q => q.name)])].slice(0,3)
  }
  const order = list.map((text,i) => ({ text, right: i===0 }))
  const n = (correct.midi + a) % order.length
  return [...order.slice(n),...order.slice(0,n)]
}

// The score is the studio guitar. On the player's neck show every instance
// of the selected pitch. Bring an out-of-range note into the nearest register
// and say exactly how many octaves the examples differ by.
export function places(it, q) {
  const found = []
  for (let s = 0; s < it.n; s++) for (let f = Math.max(it.capo || 0,it.starts[s]); f<=it.frets; f++) {
    const midi = it.midi[s]+f
    if ((midi-q.midi)%12===0) found.push({s,f,midi})
  }
  const gap = Math.min(...found.map(n => Math.abs(n.midi-q.midi)))
  return found.filter(n=>Math.abs(n.midi-q.midi)===gap)
}

export function score(p, part = 'both') {
  const notes = p.play.filter(q => part === 'both' || (part === 'high') === (p.pieces[q.id].role === (p.title === 'Metric modulation' ? 'change' : 'home')))
  const events = notes.flatMap(q => {
    const s = 6-q.string
    return [{t:q.t, inst:'gtr', k:'pluck', s, n:q.midi, v:.83, mute:0},
      {t:q.t+q.d-.01, inst:'gtr', k:'damp', s, t0:q.t}]
  }).sort((a,b) => a.t-b.t || (a.k==='damp'?-1:1))
  return { notes, events, length: Math.max(...notes.map(q=>q.t+q.d))+.55 }
}
