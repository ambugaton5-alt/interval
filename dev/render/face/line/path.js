// Work from the chord as written, independently of the current scale.
import { low, mod } from '../kit.js'
import { chord } from '../changes.js'

export function harmony(key, name) {
  const c = chord(key, name)
  return c && { ...c, symbol:name }
}

export function places(it, pc) {
  const out = []
  for (let s=0; s<it.n; s++) {
    const first = low(it,s)
    for (let f=first+mod(pc-it.midi[s]-first,12); f<=it.frets; f+=12)
      out.push({s, f, midi:it.midi[s]+f})
  }
  return out
}

// Start a few frets above the capo with room to slide in either direction.
export function choose(it, pc) {
  const distance = p => Math.abs(p.f - it.capo - 3)
  return places(it,pc).sort((a,b) => distance(a)-distance(b) || b.s-a.s)[0]
}

function nearest(it, tones, from) {
  if (tones.some(t => t.pc === from.midi%12)) return from
  let best, pitch = Infinity, string = Infinity, hand = Infinity
  // Minimize semitones. In a tie, stay on the same string if possible.
  for (const t of tones) for (const p of places(it,t.pc)) {
    const d = Math.abs(from.midi-p.midi), s = Math.abs(from.s-p.s), f = Math.abs(from.f-p.f)
    if (d<pitch || d===pitch && (s<string || s===string && f<hand)) {
      best=p; pitch=d; string=s; hand=f
    }
  }
  return best
}

// Keep written extensions on hits. Count a miss inside the octave, so
// a held G is 4 over D and the 3 is just one fret below it.
const steps = ['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7']
export function path(it, events, seed, move, start=0) {
  const line = []
  let from = seed
  for (let step=0; step<events.length; step++) {
    const i = mod(start+step,events.length), event = events[i]
    const tones = event.c.tones.filter(t => !t.guest)
    const p = move ? nearest(it,tones,from) : from
    const tone = tones.find(t => t.pc === p.midi%12)
    const number = tone?.role === 'R' ? '1' : tone?.role ?? steps[mod(p.midi-event.c.pc,12)]
    line[i] = {...event, p, number, hit:!!tone, changed:from.s!==p.s || from.f!==p.f}
    from=p
  }
  return line
}
