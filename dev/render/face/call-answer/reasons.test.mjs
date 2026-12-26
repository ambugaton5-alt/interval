// node --test dev/render/face/call-answer/reasons.test.mjs
// Session.log and Transport.tell metadata. The microphone test lives separately.
import test from 'node:test'
import assert from 'node:assert/strict'
import { explain, midi } from './reasons.js'

const log = (heard, chose, said, how = null) => ({
  k: 'reply', heard: heard.split(' ').map(n => ({ n })), chose, said, how
})
const lead = (...ms) => ms.map(m => ({ m, ch: 'lead' }))
const none = { text: '', kept: [] }

test('pitch names follow the octave Session writes, including B sharp', () => {
  assert.deepEqual(['A3', 'B♭3', 'C♯4', 'B♯4', 'D𝄫4', 'C-1', '?'].map(midi),
    [57, 58, 61, 60, 60, 0, null])
})

test('a plan, a withdrawn line, a stale tag and silence say nothing', () => {
  const entry = log('A3 B3 C4', 'echo', 'A3 B3 D4')
  assert.deepEqual(explain(entry), none)
  assert.deepEqual(explain({ ...entry, cut: true }, lead(57, 59)), none)
  assert.deepEqual(explain(entry, lead(57, 61)), none)
  assert.deepEqual(explain({ ...entry, chose: 'silence' }, lead(57)), none)
  assert.deepEqual(explain({ ...entry, heard: [] }, lead(57)), none)
  assert.deepEqual(explain(null, lead(57)), none)
})

test('a new ending waits for the last attack, even when the log promises one', () => {
  const entry = log('A3 B3 C4', 'echo', 'A3 B3 F4', 'your rhythm, a new ending')
  assert.deepEqual(explain(entry, lead(57)), { text: '', kept: [{ you: 0, reply: 0 }] })
  assert.equal(explain(entry, lead(57, 59)).text, 'The opening rhythm comes back.')
  assert.equal(explain(entry, lead(57, 59, 65)).text, 'Your rhythm, a new ending.')
  const same = { ...entry, said: 'A3 B3 C4' }
  assert.equal(explain(same, lead(57, 59, 60)).text, 'Your notes and rhythm come back.')
})

test('only the chosen melody can keep a pitch, once per heard note, in its octave', () => {
  const entry = log('G3 E3 C3', 'completion', 'G3 E3 F3', 'finishes the thought')
  // G and E come back. C in the lower harmony of the last attack is incidental.
  assert.deepEqual(explain(entry, lead(55, 52, 53, 48)).kept,
    [{ you: 0, reply: 0 }, { you: 1, reply: 1 }])
  const repeat = log('A3 B3 C4', 'counterphrase', 'C4 C4 B2')
  assert.deepEqual(explain(repeat, lead(60, 60, 47)).kept, [{ you: 2, reply: 0 }])
})

test('the two dry calls can turn in opposite directions, or lose the inversion in voicing', () => {
  const up = log('A3 B3 C4', 'counterphrase', 'D4 C4 B3', 'turned over')
  const down = log('G3 C3', 'counterphrase', 'E3 B3', 'turned over')
  assert.equal(explain(up, lead(62, 60, 59)).text, 'Your climb comes back as a fall.')
  const duplicate = log('A3 A3 B3 C4', 'counterphrase', 'D4 D4 C4 B3', 'turned over')
  assert.equal(explain(duplicate, lead(62, 62, 60, 59)).text, 'Your climb comes back as a fall.')
  assert.equal(explain(down, lead(52, 59)).text, 'Your fall comes back as a climb.')
  assert.equal(explain({ ...up, said: 'C4 D4 F4' }, lead(60, 62, 65)).text,
    'Your rhythm comes back.')
})

test('a completion can pick up the last pitch or the start of a phrase', () => {
  const last = log('A3 B3 C4', 'completion', 'C4 D4 F4', 'finishes the thought')
  assert.deepEqual(explain(last, lead(60, 62, 65, 62)), {
    text: 'The reply starts on your last note.', kept: [{ you: 2, reply: 0 }]
  })
  const first = log('G3 E3 C3', 'completion', 'G3 E3 F3', 'finishes the thought')
  assert.equal(explain(first, lead(55, 52, 53)).text, 'Your opening leads to F.')
})

test('a bend can start below the planned pitch, without claiming either one as kept', () => {
  const entry = log('D4 E4 F4', 'echo', 'C4 E4 F4')
  assert.deepEqual(explain(entry, lead(60, 62)).kept, [])
  assert.deepEqual(explain(entry, lead(60, 62, 65)).kept, [{ you: 2, reply: 2 }])
  assert.deepEqual(explain(entry, [{ m: 60 }, { m: 62, ch: 'keys' }]), none)
  assert.equal(explain(entry, lead(60, 64, 63)).text, 'Your rhythm comes back.')
})

test('recall stays neutral about who played the remembered phrase', () => {
  const entry = log('A3 B3 C4', 'recall', 'F3 D3 F3', 'from bar 4')
  assert.equal(explain({ ...entry, from: 'm4' }, lead(53, 50)).text,
    'A phrase from earlier comes back.')
})

test('support, stretch and contrast do not invent a repeated pitch', () => {
  assert.deepEqual(explain(log('G3 C3', 'support', 'F3', 'two held notes'), lead(53)),
    { text: 'A held sound leaves room.', kept: [] })
  assert.deepEqual(explain(log('G3 C3', 'stretched', 'E3 B3'), lead(52, 59)),
    { text: 'Your opening stretches out.', kept: [] })
  const contrast = log('G3 C3', 'contrast', 'F3 D3 F3', 'a different shape')
  assert.deepEqual(explain(contrast, lead(53, 50)), none)
  assert.deepEqual(explain(contrast, lead(53, 50, 53)),
    { text: 'A different shape lands on F.', kept: [] })
})

test('a discarded pickup does not steal the timing of the next pitch', async () => {
  const { accepted } = await import('./reasons.js')
  const entry = log('A3 B3 C4', 'echo', 'A3 B3 C4')
  const notes = [57, 61, 59, 60].map((m, i) => ({ m, f: i * 10000 }))
  assert.deepEqual(accepted(entry, notes).map(n => n.f), [0, 20000, 30000])
  assert.deepEqual(accepted(entry, notes.slice(2)).map(n => n.f), [undefined, 20000, 30000])
  const heard = accepted(entry, notes)
  const reply = times => lead(57, 59, 60).map((n, i) => ({ ...n, f: 70000 + times[i] }))
  assert.equal(explain(entry, reply([0, 21000, 30000]), heard).text, 'Your notes and rhythm come back.')
  assert.equal(explain(entry, reply([0, 10000, 30000]), heard).text, 'Your notes come back with a different rhythm.')
})

test('missing attack times never imply either a new or an identical rhythm', () => {
  const entry = log('A3 B3', 'echo', 'A3 B3')
  const picks = [{ m: 57 }, { m: 59, f: 20000 }]
  const reply = [{ m: 57, f: 40000 }, { m: 59, f: 60000 }]
  assert.equal(explain(entry, reply, picks).text, 'Your notes come back.')
  assert.equal(explain({ ...entry, chose: 'stretched' }, reply, picks).text, 'The reply lands on B.')
})
