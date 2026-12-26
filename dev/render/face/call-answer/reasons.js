// A choice in Session.log describes an intention. The neck only gets to
// describe what made it to Transport's reply messages and has sounded.
import { parseNote } from '../../../src/ensemble/theory.mjs'

// Session.name appends the octave of the sounding MIDI note, even for B♯.
export function midi(name) {
  const m = /^([A-G][#♯b♭x𝄪𝄫]*)(-?\d+)$/u.exec(name)
  return m ? parseNote(m[1]).pc + 12 * (1 + Number(m[2])) : null
}

function sentence(entry, call, line, complete) {
  const { chose, how, from } = entry
  if (line.length < 2 && !complete) return ''
  if (chose === 'recall' && from) return 'A phrase from earlier comes back.'
  if (chose === 'support') return 'A held sound leaves room.'
  const names = entry.said.split(' ').map(n => n.replace(/-?\d+$/, ''))
  const end = complete && line.at(-1) != null ? names.at(-1) : null
  const landing = end ? 'The reply lands on ' + end + '.' :
    complete ? 'The reply starts on ' + names[0] + '.' : ''
  if (chose === 'contrast' && end) return 'A different shape lands on ' + end + '.'
  if (line.length < 2 || call.length < 2) return landing
  if (chose === 'stretched') return 'Your opening stretches out.'
  if (chose === 'counterphrase') {
    // A sustained attack can register twice at the same pitch.
    const i = call.findIndex(m => m !== call[0])
    const up = Math.sign(call[i] - call[0])
    if (i > 0 && line[i] != null && line.slice(0, i).every(m => m === line[0]) &&
        up === Math.sign(line[0] - line[i]))
      return up > 0 ? 'Your climb comes back as a fall.' : 'Your fall comes back as a climb.'
    return 'Your rhythm comes back.'
  }
  if (chose === 'echo') {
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
    if (how === 'starts yours, ends its own way')
      return end ? 'Your opening rhythm leads to ' + end + '.' : 'The opening rhythm comes back.'
    if (how === 'carries it on')
      return end && line.length > call.length ? 'Your rhythm carries on to ' + end + '.' : 'The opening rhythm comes back.'
    // “Finishes the thought” can start from either end of the call.
    if (line[0] === call.at(-1)) return 'The reply starts on your last note.'
  }
  return landing
}

// Pass the played prefix of one tag, in delivery order. The last attack
// can have a harmony note underneath it, absent from the planned melody.
// Each ring points to a real pitch, in the same octave, at most once.
export function explain(entry, played = []) {
  const empty = { text: '', kept: [] }
  if (entry?.k !== 'reply' || entry.chose === 'silence' || entry.cut ||
      !entry.said || !entry.heard?.length || !played.length) return empty
  const heard = entry.heard.map(h => midi(h.n))
  const plan = entry.said.split(' ').map(midi)
  if (heard.includes(null) || plan.includes(null)) return empty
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
  const text = sentence(entry, heard.slice(-8), line, line.length === plan.length)
  return { text, kept }
}
