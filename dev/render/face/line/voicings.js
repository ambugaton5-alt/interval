// Pick from the existing chord charts. Never refinger a grip or stretch
// it to include the chosen fret. A grip must still name the whole chord.
import { once, tuningFor } from '../kit.js'
import { bookOf, shapesOf, read } from '../view-chords.js'

const options = once((inst, tuning, capo, symbol) => {
  const ch = read(symbol)
  if (!ch) return []
  const tun = tuningFor(inst,tuning,capo)
  const { fams, first } = bookOf(tun,ch)
  const everyday = fams.find(f => f.id===first.fam)?.grips[first.i]
  const needed = ch.q.reqS.map(d => (ch.pc+d)%12)
  // Keep the book's default first for ties, followed by the CAGED shapes.
  return [everyday, ...shapesOf(tun,ch).map(x => x.grip), ...fams.flatMap(f=>f.grips)]
    .filter(g => g && needed.every(pc => g.notes.some(n=>n.pc===pc)) &&
      (!ch.bass || g.bass?.pc === ch.bass.pc))
})

export function withNote(st, symbol, p) {
  const pc = p.midi%12
  if (!read(symbol)?.tones.some(t => t.pc===pc && !t.guest)) return null
  let samePitch, anotherOctave
  for (const g of options(st.inst,st.tuning,st.capo,symbol)) {
    if (g.frets[p.s]===p.f) return g.notes
    for (const n of g.notes) {
      if (n.midi===p.midi) samePitch ??= g.notes
      if (n.pc===pc) anotherOctave ??= g.notes
    }
  }
  return samePitch ?? anotherOctave ?? null
}
