// A choice in Session.log describes an intention. The neck only gets to
// describe what made it to Transport's reply messages and has sounded.
import { parseNote } from '../../../src/ensemble/theory.mjs'

// Session.name appends the octave of the sounding MIDI note, even for B♯.
export function midi(name) {
  const m = /^([A-G][#♯b♭x𝄪𝄫]*)(-?\d+)$/u.exec(name)
  return m ? parseNote(m[1]).pc + 12 * (1 + Number(m[2])) : null
}

// Work back from the last accepted pick. A weak attack or bleed can be
// discarded between two real notes. Don't slide later times into its place
// or make up a time for a pitch with no matching attack.
export function accepted(entry, picks) {
  let end = picks.length
  return entry.heard.slice().reverse().map(h => {
    const m = midi(h.n)
    let j = end - 1
    while (j >= 0 && picks[j].m !== m) j--
    if (j >= 0) end = j
    return { m, f: picks[j]?.f, len: h.len, v: h.v }
  }).reverse()
}

export function rhythm(you, played) {
  // The partner can quantise a pick or change the ending. Check actual
  // spacings before describing an echo that may have changed in voicing.
  if (played.length < 2 || you.length < played.length) return false
  return played.slice(1).every((n, i) => {
    const gap = you[i + 1].f - you[i].f
    const reply = n.f - played[i].f
    return gap > 0 && reply > 0 && Math.abs(reply - gap) <= Math.max(2880, .15 * gap)
  })
}

function sentence(entry, call, line, complete, you, played) {
  const { chose, how, from } = entry
  if (line.length < 2 && !complete) return ''
  if (chose === 'recall' && from) return 'A phrase from earlier comes back.'
  if (chose === 'support') return 'A held sound leaves room.'
  const names = entry.said.split(' ').map(n => n.replace(/-?\d+$/, ''))
  const end = complete && line.at(-1) != null ? names.at(-1) : null
  const landing = end ? 'The reply lands on ' + end + '.' :
    complete ? 'The reply starts on ' + names[0] + '.' : ''
  if (entry.musician) {
    if (!end || !call.length) return ''
    const start = names[0]
    const delta = Math.abs(line.at(-1) - line.at(-2))
    if (line[0] === call.at(-1) && line[0] !== line.at(-1))
      return 'Your last ' + start + ' leads to ' + end + '.'
    if (line[0] === call[0] && line[1] === call[1] && line.length > 2)
      return 'Your opening leads to ' + end + '.'
    if (call.includes(line[0]) && line.at(-1) === line[0])
      return 'The line comes back to your ' + start + '.'
    if (call.includes(line[0])) return 'Your ' + start + ' leads to ' + end + '.'
    if (rhythm(you || [],played)) return 'Your rhythm lands on ' + end + '.'
    if (delta === 1) return 'A half step leads to ' + end + '.'
    return landing
  }
  if (chose === 'contrast' && end) return 'A different shape lands on ' + end + '.'
  if (line.length < 2 || call.length < 2) return landing
  // Session spells its operation even on a partial echo. Check the part
  // it actually used, leaving an invented ending out of the comparison.
  const source = how === 'the end of it, answered' ? you?.slice(-line.length) : you
  const count = chose === 'completion' && how !== 'carries it on' ? 2 : Math.min(call.length, line.length)
  const timed = source?.slice(0, count).every(n => Number.isFinite(n.f))
  const sameTime = !you || (timed && rhythm(source, played.slice(0, count)))
  if (chose === 'stretched') {
    if (you && !(played[1].f - played[0].f > you[1].f - you[0].f)) return landing
    return 'Your opening stretches out.'
  }
  if (chose === 'counterphrase') {
    // A sustained attack can register twice at the same pitch.
    const i = call.findIndex(m => m !== call[0])
    const up = Math.sign(call[i] - call[0])
    if (i > 0 && line[i] != null && line.slice(0, i).every(m => m === line[0]) &&
        up === Math.sign(line[0] - line[i]))
      return up > 0 ? 'Your climb comes back as a fall.' : 'Your fall comes back as a climb.'
    return sameTime ? 'Your rhythm comes back.' : landing
  }
  if (chose === 'echo') {
    if (!sameTime) {
      if (complete && line.length === call.length && line.every((m, i) => m === call[i]))
        return timed ? 'Your notes come back with a different rhythm.' : 'Your notes come back.'
      return landing
    }
    if (how === 'the end of it, answered') return 'The rhythm of your ending comes back.'
    if (how === 'first half' || !complete || line.length < call.length) return 'The opening rhythm comes back.'
    if (!end) return 'Your rhythm comes back.'
    if (line.every((m, i) => m === call[i])) return 'Your notes and rhythm come back.'
    if (line.at(-1) % 12 !== call.at(-1) % 12) return 'Your rhythm, a new ending.'
    return 'Your rhythm comes back to ' + end + '.'
  }
  if (chose === 'completion') {
    if (end && line.length > 2 && line[0] === call[0] && line[1] === call[1])
      return 'Your opening leads to ' + end + '.'
    if (sameTime && how === 'starts yours, ends its own way')
      return end ? 'Your opening rhythm leads to ' + end + '.' : 'The opening rhythm comes back.'
    if (sameTime && how === 'carries it on')
      return end && line.length > call.length ? 'Your rhythm carries on to ' + end + '.' : 'The opening rhythm comes back.'
    // “Finishes the thought” can start from either end of the call.
    if (line[0] === call.at(-1)) return 'The reply starts on your last note.'
  }
  return landing
}

// Pass the played prefix of one tag, in delivery order. The last attack
// can have a harmony note underneath it, absent from the planned melody.
// Each ring points to a real pitch, in the same octave, at most once.
export function explain(entry, played = [], you, voicing) {
  const empty = { text: '', kept: [] }
  if (entry?.k !== 'reply' || entry.chose === 'silence' || entry.cut ||
      !entry.said || !entry.heard?.length || !played.length) return empty
  const heard = entry.heard.map(h => midi(h.n))
  const written = entry.said.split(' ').map(midi)
  if (heard.includes(null) || written.includes(null)) return empty
  // An alto can move the line down an octave. Verify the whole voicing
  // against the decision, then compare exact sounding pitches for rings.
  const plan = voicing || written
  if (plan.length !== written.length || plan.some((m,i) =>
    !Number.isInteger(m) || (m - written[i]) % 12 !== 0)) return empty
  const line = plan.slice(0, played.length)
  const kept = [], used = new Set()
  for (const [reply, target] of line.entries()) {
    const { m, ch } = played[reply]
    // On a bend the worklet gets the starting fret, the log the destination.
    // Neither is evidence for marking a shared pitch on the neck.
    if (ch === 'lead' && target >= 62 && target > plan[reply - 1] && target - m === 2) {
      line[reply] = null
      continue
    }
    if (target !== m) return empty
    const you = heard.findIndex((pitch, i) => pitch === m && !used.has(i))
    if (you !== -1) { kept.push({ you, reply }); used.add(you) }
  }
  // Partner.consider takes the last eight pitched notes of a long phrase.
  const text = sentence(entry, heard.slice(-8), line, line.length === plan.length, you?.slice(-8), played)
  return { text, kept }
}
