import { test } from 'node:test'
import assert from 'node:assert/strict'
import { register, part } from './part.js'
import { explain } from '../reasons.js'

function bench(instrument, style = 'funk') {
  const seg = { zero: 0, lead: .12, end: 6720, bpm: 92,
    bars: [{ at: 0, chords: [{ t: 0, sym: 'Dm6' }] }] }
  const client = { off: 1234, segs: [seg] }
  const events = []
  const player = part(client, instrument, { play(n, tag) { events.push({ ...n, tag }); return n.t } }, style)
  return { player, events }
}
const attack = (m, f) => ({ m, f, d: 20000, ch: 'lead' })
const entry = { k: 'reply', chose: 'completion', heard: [{ n: 'C4', v: .7 }, { n: 'D4', v: .8 }], said: 'C4 D4 F4' }
const batch = { tag: 'reply1', notes: [attack(60, 24000), attack(60, 44500)] }

test('one breath across deliveries, a bend resolves to its target, no phantom guitar double stop', () => {
  for (const instrument of ['piano','ep','sax']) {
    const { player, events } = bench(instrument)
    const first = player.reply(batch, entry)
    assert.deepEqual(first.map(n => n.m), [60,62])
    assert.deepEqual(first.map(n => n.f), [24000,44500])
    assert.equal(events.length, 2)
    const tail = player.reply({ tag: batch.tag, notes: [attack(63,65000), attack(62,64900)] }, entry)
    assert.deepEqual(tail.map(n => n.m), [65])
    assert.equal(tail[0].f, 65000)
    if (instrument === 'sax') {
      assert.equal(events.length, 3)
      assert.ok(events[2].skip > 0)
    } else {
      assert.equal(events.length, 4)
      assert.ok(events[3].m < events[2].m && events[3].v < events[2].v)
    }
    // No more transport notes were decided for this line.
    assert.deepEqual(player.reply(batch, entry), [])
    assert.equal(explain(entry, [...first,...tail], undefined, player.pitches).text, 'Your opening leads to F.')
  }
})

test('register changes preserve shape when possible and never claim octave equivalence for a ring', () => {
  const { player } = bench('sax')
  const e = { ...entry, said: 'E5 G5 A5', heard: [{ n: 'E5' }, { n: 'G4' }] }
  const notes = player.reply({tag: 'a', notes: [attack(76, 12000), attack(79, 32000), attack(81, 52000)]}, e)
  assert.deepEqual(notes.map(n => n.m), [64,67,69])
  const result = explain(e, notes, undefined, player.pitches)
  assert.deepEqual(result.kept, [{ you: 1, reply: 1 }])
  assert.ok(result.text)
  assert.deepEqual(explain(e, notes, undefined, [64,67,70]), { text: '', kept: [] })
  for (let base = 20; base <= 93; base++) {
    const raw = [base, base+2, base+5, base-2]
    const voiced = register(raw, 'sax')
    assert.ok(voiced.every(m => m >= 49 && m <= 80))
    assert.equal(new Set(voiced.map((m,i) => (m-raw[i])/12)).size, 1)
  }
})

test('the requested melody uses the same recordings, with no added harmony on entry', () => {
  for (const name of ['ep','piano','sax']) {
    const { player, events } = bench(name, 'lowriff')
    const notes = [62,59,62].map((m,i) => ({m,t: 1 + i*.43, length:.4,v:.71}))
    const line = player.call(notes, [])
    assert.equal(events.length, 3)
    assert.deepEqual(line.map(n => n.m), [62,59,62])
    assert.deepEqual(line.map(n => n.t), notes.map(n => n.t))
    assert.ok(events.every(e => e.tag === 'call'))
  }
})
