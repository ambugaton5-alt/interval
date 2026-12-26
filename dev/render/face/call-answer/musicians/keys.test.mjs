import assert from 'node:assert/strict'
import test from 'node:test'
import { chord } from '../../../../src/ensemble/theory.mjs'
import { keys } from './keys.js'

const note = Object.freeze({ m: 62, t: 1, length: .46, v: .69 })
const player = Array.from({ length: 3 }, () => ({ len: .75, v: .65 }))
const ending = { instrument: 'piano', beat: .5, chord: 'Dm6', nextChord: 'Dm6',
  source: player, index: 2, total: 3, previous: { m: 59 }, next: null, last: true, call: false }

test('D over Dm6 can ring with F on grand, B on electric piano, and alone on the first call', () => {
  for (const [instrument, lower] of [['piano', 53], ['ep', 59]]) {
    const ctx = { ...ending, instrument }
    const [top, support] = keys(note, ctx)
    assert.equal(top.m, note.m)
    assert.equal(top.t, note.t)
    assert.equal(support.m, lower)
    assert.ok(support.v < top.v)
    assert.ok(support.t > top.t && support.t - top.t < .017)
    assert.ok(support.t + support.length + support.release < top.t + top.length)
    assert.deepEqual(keys(note, { ...ctx, source: [], call: true }), [top])
  }
})

test('a slur catches, a repeated key lifts, a short pick leaves space', () => {
  const inside = { ...ending, index: 1, last: false, next: { m: 60, t: 1.5 } }
  const [joined] = keys(note, inside)
  const [again] = keys(note, { ...inside, next: { m: 62, t: 1.5 } })
  const [short] = keys(note, { ...inside, source: [player[0], { len: .13 }] })
  assert.ok(joined.length > .5 && joined.length < .53)
  assert.ok(again.length + again.release < .52)
  assert.ok(short.length + short.release < .2)
  assert.ok(joined.v > again.v)
  assert.ok(keys({ ...note, v: .9 }, inside)[0].v > joined.v)
})

test('follow the change, keep the top line alone across a rest and on passing notes', () => {
  const overG = keys(note, { ...ending, nextChord: 'G' })
  assert.equal(overG[1].m, 59)
  assert.ok(overG[0].release < keys(note, ending)[0].release)
  for (const change of [{ chord: null }, { chord: 'N.C.' }, { nextChord: 'rest' }, { chord: 'C' }])
    assert.equal(keys(note, { ...ending, ...change }).length, 1)
})

test('an accented short riff lifts from the keys without shortening a sustained line', () => {
  const inRiff = { ...ending, index: 0, last: false, style: 'lowriff' }
  const short = { ...note, length: .22, v: .81 }
  assert.ok(keys(short, inRiff)[0].length < .15)
  assert.equal(keys(short, { ...inRiff, style: 'swing' })[0].length, short.length)
  assert.equal(keys(note, inRiff)[0].length, note.length)
})

test('keep support within one hand and inside the chord across registers and tempos', () => {
  for (const instrument of ['piano', 'ep']) for (const beat of [.3, .5, .9])
    for (const symbol of ['Dm6', 'Cmaj7/G', 'A5', 'C#dim7', 'B7sus4', 'Eb7#9', 'F#m7b5'])
      for (let m = 48; m <= 84; m++) {
        const [top, low] = keys({ ...note, m, length: beat }, { ...ending, instrument, beat,
          chord: symbol, nextChord: symbol })
        assert.equal(top.m, m)
        if (!low) continue
        assert.ok(chord(symbol).pcs.has(low.m % 12))
        assert.ok(low.m >= 50 && m - low.m >= 3 && m - low.m <= 9)
        assert.ok(low.length > 0 && low.release > 0 && low.v > 0 && low.v < top.v)
      }
})
