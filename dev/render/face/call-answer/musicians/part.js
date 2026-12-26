import { performedChord } from '../develop.js'
import { midi } from '../reasons.js'
import { keys } from './keys.js'
import { alto } from './alto.js'
import { closure, contour, inflection, position, tradition, weight } from './human.js'

export const musicians = [
  ['guitar', 'Guitarist'], ['piano', 'Pianist · grand'],
  ['ep', 'Pianist · electric'], ['sax', 'Alto saxophonist']
]

// The neck and the recordings both use concert pitch. Keep a whole line
// together if it falls off the end of the instrument. A written E♭ alto
// part would need transposing, but these are sounding notes already.
export function register(pitches, instrument) {
  if (!pitches.length) return []
  const [lo, hi] = instrument === 'sax' ? [49, 80] : [43, 88]
  const bottom = Math.ceil((lo - Math.min(...pitches)) / 12)
  const top = Math.floor((hi - Math.max(...pitches)) / 12)
  const shift = Math.min(top, Math.max(0, bottom))
  return pitches.map(p => {
    const m = p + shift * 12
    return m < lo ? m + 12 * Math.ceil((lo - m) / 12) :
      m > hi ? m - 12 * Math.ceil((m - hi) / 12) : m
  })
}

// The session sends the fretted start of a bend, then sometimes a lower
// guitar string on the last beat. Use the decided melody at those attack
// times. Each musician supplies their own articulation and harmony.
export function melody(entry) {
  if (!entry?.said) return []
  const line = entry.said.split(' ').map(midi)
  return line.every(Number.isFinite) ? line : []
}

function accents(source, i) {
  const strengths = source.map(n => n.v).filter(Number.isFinite)
  if (!strengths.length || !Number.isFinite(source[i]?.v)) return 0
  const mean = strengths.reduce((x, v) => x + v, 0) / strengths.length
  return Math.max(-.18, Math.min(.18, (source[i].v - mean) * .9))
}

export function score(notes, { instrument, source, beat, style, chordAt, call, total, from = 0, before = null, scale }) {
  const line = notes.map((n, j) => ({ ...n, v: Math.min(.98, Math.max(.32, n.v + accents(source, from + j))) }))
  let inner = before?.inner
  return line.map((note, j) => {
    const index = from + j
    const context = { instrument, scale, beat, style, source, index, total, call,
      last: index === total - 1, previous: line[j-1] || before, next: line[j+1] || null,
      chord: chordAt(note.t), nextChord: chordAt(note.t + note.length + .1) }
    if (note.answer) note.inner = inner
    const events = instrument === 'sax' ? [alto(note, context)] : keys(note, context)
    if (note.answer && events[1]) inner = note.inner = events[1].m
    return { note, events }
  })
}

const SR = 48000

// Keep a player's fingers or breath continuous even though the transport
// hands over only a few notes at a time. No event is made from a log alone.
export function part(client, instrument, sound, style, writer) {
  let current, before, index = 0, pitches = [], basis, plan
  function play(notes, tag, source, call) {
    const seg = client.segs.at(-1), beat = 60 / seg.bpm
    const zero = (seg.zero + client.off + 128) / SR + seg.lead
    const chordAt = t => performedChord(seg, (t - zero) / beat)
    const groups = score(notes, { instrument, scale: writer?.scale, beat, style, chordAt, source, call,
      total: call ? notes.length : pitches.length, from: call ? 0 : index, before: call ? null : before })
    return groups.map(({ note, events }) => {
      const t = sound.play(events[0], tag)
      for (const e of events.slice(1)) sound.play({ ...e, t: t + e.t - note.t }, tag)
      if (call) return { ...note, t, length: events[0].length }
      before = note
      index++
      return { m: note.m, ch: instrument, f: Math.round(t * SR) - client.off - 128,
        d: Math.round(events[0].length * SR) }
    })
  }
  return {
    ...sound,
    get pitches() { return pitches },
    get decision() { return plan?.decision },
    heard(m) { writer?.heard(m) },
    forget() {
      writer?.clear()
      plan = before = current = null
      basis = pitches = []
      index = 0
    },
    invitation(notes, idea, hand) {
      return writer?.invitation(notes, idea, hand, client.segs.at(-1), client.off)
    },
    call(notes, source) {
      const voiced = register(notes.map(n => n.m), instrument)
      return play(notes.map((n,i) => {
        if (voiced[i] === n.m) return n
        // A transposed call needs a new place on the neck too.
        return { m: voiced[i], v: n.v, t: n.t, length: n.length }
      }), 'call', source, true)
    },
    reply(batch, entry) {
      if (batch.tag !== current) {
        before = null
        current = batch.tag
        index = 0
        basis = pitches = register(melody(entry), instrument)
        plan = null
      }
      const source = entry?.heard || [], seg = client.segs.at(-1)
      if (writer && basis.length) {
        plan = writer.next(entry,basis,batch,index,seg)
        if (plan) pitches = plan.line
      }
      const beat = 60 / seg.bpm, genre = tradition(style)
      const line = batch.notes.slice(0, Math.max(0, pitches.length - index)).map((n, j) => {
        const i = index+j, first = !i, last = i === pitches.length-1
        const note = { m: pitches[i], t: (n.f + client.off + 128) / SR,
          length: n.d / SR, v: first ? .76 : last ? .72 : .66 }
        if (!plan) return note
        const q = position(((n.f-seg.zero)/SR-seg.lead)/beat)
        const horn = instrument === 'sax'
        const leap = first ? 0 : Math.abs(note.m-pitches[i-1])
        if (last) note.length = Math.min(note.length, beat*closure(genre,source,horn))
        if (horn) {
          note.v += inflection({first, leap, q, beats: note.length/beat}) + contour(pitches,i)
        } else {
          const pulse = weight(style,q)
          note.v += .1*(pulse-.55)
          if (!last && (instrument === 'ep' || genre === 'funk' || genre === 'prog'))
            note.length *= instrument === 'ep' ? .62 + .23*pulse : .82 + .14*pulse
          note.answer = true
          note.offbeat = q % 24 >= 10
        }
        return note
      })
      return play(line, batch.tag, source, false)
    }
  }
}
