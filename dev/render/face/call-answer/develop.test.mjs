import assert from 'node:assert/strict'
import test from 'node:test'
import { conversationMemory, develop, harmonyAt } from './develop.js'
import { tones, leadMix } from './tone.js'
import { load } from '../tools/engines.cjs'
import { Song } from '../../../src/ensemble/song.mjs'

const { model, 'call-answer/music': music } = await load('model', 'call-answer/music')
const { touch } = await import('./touch.js')
const state = model.clean({ tonic: 'D', scale: 'dorian', tempo: 60 })
const hand = music.hand(state)
const hear = (pitches, times) => pitches.map((m, j) => ({ m, len: j === pitches.length-1 ? .85 : .3, f: times[j] * 48000 }))
const up = hear([57,59,60], [0,.5,1.25])
const down = hear([55,52,48], [0,.25,.5])
const pitch = notes => notes.map(n => n.m)
const times = notes => notes.map(n => n.at)
const direction = notes => notes.slice(1).map((n,i) => Math.sign(n.m - notes[i].m))

test('change only the rhythm or only the shape and the invitation follows', () => {
  function first(line) {
    const mem = conversationMemory()
    mem.hear(line, 1)
    return develop(hand, mem.request(1)).notes
  }
  const a = first(up), b = first(hear(pitch(up), times(first(down)))), c = first(down)
  assert.deepEqual(times(a), [0,.5,1.25])
  assert.deepEqual(times(b), times(c))
  assert.deepEqual(pitch(a), pitch(b))
  assert.deepEqual(direction(a), [1,1])
  assert.deepEqual(direction(c), [-1,-1])
  assert.ok([a,b,c].every(line => line.some(n => n.m === 59)))
})

test('a player’s idea can return after other turns, with the latest ending', () => {
  const memory = conversationMemory()
  for (const p of [up, down, up, hear([59,57,59], [0,.25,1]), down]) memory.hear(p, 1)
  const first = memory.request(1), second = memory.request(1)
  assert.equal(first.earlier, false)
  assert.equal(second.earlier, true)
  assert.deepEqual(pitch(second.source), pitch(up))
  assert.notDeepEqual(pitch(second.source), pitch(second.line))
  assert.deepEqual(times(develop(hand, first).notes), [0,.25,.5])
  const later = develop(hand, second)
  assert.deepEqual(times(later.notes), [0,.5,1.25])
  assert.deepEqual(direction(later.notes), [1,-1])
  assert.match(later.hint, /earlier rhythm/)
  memory.clear()
  assert.deepEqual(memory.request(1).line, [])
})

test('a return needs a real recurrence, and a pair never turns into a run', () => {
  const memory = conversationMemory()
  for (const p of [up, down]) memory.hear(p, 1)
  memory.request(1)
  assert.equal(memory.request(1).earlier, false)
  for (const p of [up, up, down.slice(0,2)]) memory.hear(p, 1)
  for (let i=0; i<8; i++) assert.equal(develop(hand, memory.request(1)).notes.length, 2)
})

test('do not claim a matching rhythm when the earlier picks have spread out', () => {
  const memory = conversationMemory()
  const fast = hear(pitch(up), [0, .09, .18])
  for (const p of [fast, fast, down]) memory.hear(p, 1)
  memory.request(1)
  const call = develop(hand, memory.request(1))
  assert.deepEqual(times(call.notes), [0, .25, .5])
  assert.match(call.hint, /earlier idea lands/)
})

test('change tempo without moving the offbeat inside the phrase', () => {
  const memory = conversationMemory()
  memory.hear(up, 1)
  const h = music.hand({ ...state, tempo: 120 })
  assert.deepEqual(times(develop(h, memory.request(.5)).notes), [0,.25,.625])
})

test('chord changes inside a bar and over a loop can share a held note', () => {
  const seg = { end: 6720, bars: [{ at: 0, chords: [{t:0,sym:'Dm'}, {t:3360,sym:'G'}] }] }
  assert.equal(harmonyAt(seg, 3360), 'G')
  assert.equal(harmonyAt(seg, 6720), 'Dm')
  const { notes, hint } = develop(hand, { line: [] }, { harmony: t => harmonyAt(seg, t * 1680) })
  assert.equal(notes.at(-1).m % 12, 2)
  assert.match(hint, /Hold D from Dm into G/)
  assert.ok(notes.at(-1).at + notes.at(-1).length > 2)
})

test('moving the accent changes the playing without moving the notes', () => {
  const notes = hand.call()
  const play = vel => touch(notes, vel.map(v => ({v})), 'funk', true)
  const a = play([.9,.4,.5]), b = play([.45,.5,.9])
  assert.deepEqual(pitch(a), pitch(b))
  assert.deepEqual(times(a), times(b))
  assert.ok(a[0].v > b[0].v && b.at(-1).v > a.at(-1).v)
  assert.ok(a[1].scoop && a.at(-1).sing)
  assert.ok(!touch(notes, [], 'funk', false).some(n => n.scoop || n.sing))
  const metal = touch(notes, [], 'metal', true)
  assert.ok(metal[0].length < a[0].length && !metal[1].scoop)
})

test('amp choices leave the original lead, faders and accompaniment intact', () => {
  const { doc } = music.backing(state)
  const orig = structuredClone(doc)
  const song = new Song(doc)
  const stock = song.sheet()
  for (const { rig } of tones.slice(1)) {
    song.set(leadMix(orig, rig))
    const sheet = song.sheet()
    assert.deepEqual(stock.ch.gtr, sheet.ch.gtr)
    assert.deepEqual(stock.ch.bass, sheet.ch.bass)
    assert.equal(sheet.ch.lead.kind, 'gtr')
    assert.equal(sheet.ch.lead.bank, 'lead')
  }
  song.set(leadMix(orig, ''))
  assert.deepEqual(stock, song.sheet())
  assert.deepEqual(doc, orig)
})

test('a single note after a run cannot recall the run by accident', () => {
  const m = conversationMemory()
  m.hear(hear([57,59,60,62], [0,.5,1,1.5]), 1)
  m.hear(down.slice(0,1), 1)
  assert.deepEqual(m.request(1).line, [])
})

test('the invitation teaches a real note, even on a changed ending', () => {
  for (const [scale, target] of [['dorian', 11], ['phrygian', 3], ['minorPentatonic', 5], ['mixolydian', 0]]) {
    const h = music.hand({ ...state, scale })
    assert.equal(h.target, target)
    assert.ok(h.hint.includes(h.name(target)))
    for (const line of [[], up, down]) {
      const phrase = develop(h, {line, vary: true})
      assert.ok(phrase.notes.some(n => n.m % 12 === target))
      assert.ok(phrase.notes.length <= 3)
    }
  }
})
