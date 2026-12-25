// node --test dev/render/face/tools/tuner.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {makeSense, makeDetector, makeTracker, range} from '../listen.js'

const standard = [40, 45, 50, 55, 59, 64]
const guitar = {midi: standard, frets: 22, names: [...'EADGBE']}
const tuner = (inst = guitar) => makeSense({inst, aim: 'tune'})
const at = (ear, note, cents, t, hits = 1) => ear.hear({note, cents, t, hits, level: .15, clear: .98})
function steady(ear, note, cents, start = 0) {
  let h
  for (let i = 0; i <= 20; i++) h = at(ear, note, cents, start + .03 * i)
  return h
}

test('no verdict, instruction or speech during an attack, wobble or new pluck', () => {
  const ear = tuner()
  for (let i = 0; i < 30; i++) {
    const h = at(ear, 45, i % 2 ? 17 : -13, i * .03)
    assert.deepEqual([h.words, h.said, h.string.way, h.tuned], ['', '', null, false])
  }
  const h = steady(ear, 45, 18, .9)
  assert.equal(h.string.way, 'loosen')
  const next = at(ear, 45, 18, 1.55, 2)
  assert.deepEqual([next.said, next.string.way], ['', null])
})

test('a weak reading restarts the wait, including for an unrecognised pitch', () => {
  for (const note of [45, 72]) {
    const ear = tuner()
    const heard = steady(ear, note, 0)
    assert.ok(heard.said)
    if (note === 72) assert.deepEqual([heard.string, heard.on, heard.said], [null, [], 'This is C. Play one open string at a time.'])
    const weak = ear.hear({note, cents: 0, clear: .3, level: .001, hits: 1, t: .63})
    assert.deepEqual([weak.words, weak.said, weak.tuned], ['', '', false])
    assert.equal(at(ear, note, 0, 1).said, '')
    assert.equal(at(ear, note, 0, 1.05).said, heard.said)
  }
})

test('an old instruction cannot outlast a move to zero or a loss of signal', () => {
  for (const initial of [-18, 18]) {
    const ear = tuner()
    assert.equal(steady(ear, 45, initial).string.way, initial < 0 ? 'tighten' : 'loosen')
    for (let i = 0; i < 20; i++) {
      const h = at(ear, 45, 0, .63 + i * .03)
      assert.equal(h.string.way, null)
      assert.doesNotMatch(h.said, /loosen|tighten/)
      if (i > 15) assert.equal(h.tuned, true)
    }
    assert.equal(ear.hear(null), null)
    assert.equal(at(ear, 45, -18, 2).said, '')
  }
})

test('a slow correction to zero wins over smoothing', () => {
  const ear = tuner()
  steady(ear, 45, 3.5)
  const h = at(ear, 45, 0, .61)
  assert.equal(h.cents, 0)
  assert.equal(h.string.way, null)
  assert.doesNotMatch(h.said, /loosen|tighten/)
})

test('one release clears the last automatic peg, even near a boundary', () => {
  const ear = tuner()
  assert.equal(steady(ear, 42, 35).string.s, 0)
  ear.hear(null)
  assert.equal(steady(ear, 42, 48, 1).string.s, 1)
})

test('all six octave harmonics name their own string and keep the signed error', () => {
  for (const [s, open] of standard.entries()) for (const cents of [-18, 0, 18]) {
    const h = steady(tuner(), open + 12, cents)
    assert.deepEqual([h.string?.s, h.string?.harmonic, h.string?.off, h.cents, h.tuned],
      [s, true, cents / 100, cents, cents === 0])
    assert.match(h.said, /harmonic/)
    assert.equal(h.string.way, cents === 0 ? null : cents < 0 ? 'tighten' : 'loosen')
  }
})

test('the open note wins an exact tie in Drop D, unless the player selects low D', () => {
  const ear = tuner({...guitar, midi: [38, ...standard.slice(1)], names: [...'DADGBE']})
  assert.equal(steady(ear, 50, 0).string.s, 2)
  ear.at(0, 0)
  assert.equal(steady(ear, 50, 0, .7).string.s, 0)
})

test('a manual target survives silence before the pluck but releases after it', () => {
  const ear = tuner()
  ear.at(4, 0)
  ear.hear(null)
  assert.equal(steady(ear, 57, 0).string.s, 4)
  ear.hear(null)
  assert.equal(steady(ear, 57, 0, 1).string.s, 1)
})

test('a three-cent error and a 35-cent harmonic are inside their stated limits', () => {
  for (const sign of [-1, 1]) {
    assert.equal(steady(tuner(), 45, sign * 3).tuned, true)
    assert.equal(steady(tuner(), 52, sign * 35).string.s, 0)
  }
})

test('an explicitly selected peg still takes a whole step of adjustment', () => {
  for (const [s, pitch, said] of [[2, 52, 'String 4, D: a whole step sharp, loosen.'],
    [4, 57, 'String 2, B: a whole step flat, tighten.']]) {
    const ear = tuner()
    ear.at(s, 0)
    assert.equal(steady(ear, pitch, 0).said, said)
  }
})

test('detector to tracker to tuner, fresh made strings at both sample rates', () => {
  for (const rate of [44100, 48000]) for (const [s, m] of standard.entries()) for (const octave of [0, 1]) {
    const ear = tuner(), detect = makeDetector(rate, ...range(guitar)), track = makeTracker()
    const hz = [82.40689, 110, 146.83238, 195.99772, 246.94165, 329.62756][s] * (octave + 1)
    const samples = Float32Array.from({length: rate}, (_, j) => {
      const t = j / rate - .04, phase = 2 * Math.PI * hz * t
      return t < 0 || t >= .75 ? 0 : .25 * (Math.sin(phase) + .2 * Math.sin(2 * phase)) * Math.exp(-t)
    })
    let heard = false, last
    for (let i = 0; i < samples.length; i += 128) for (const r of detect.push(samples.subarray(i, i + 128))) {
      const h = last = ear.hear(track(r))
      if (!h?.words) continue
      assert.ok(r.t >= .44)
      assert.deepEqual([h.midi, h.string?.s, !!h.string?.harmonic, h.tuned], [m, s, !!octave, true])
      assert.equal(h.said, `String ${6 - s}, ${guitar.names[s]}${octave ? ' harmonic' : ''}: in tune.`)
      heard = true
    }
    assert.equal(heard, true)
    assert.equal(last, null)
  }
})
