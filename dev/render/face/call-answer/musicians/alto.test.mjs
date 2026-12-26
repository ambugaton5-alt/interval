import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { FAMILY } from '../../../../src/ensemble/styles.mjs'
import { alto } from './alto.js'

const breath = { beat: .5, style: 'swing', index: 1, last: false, source: [] }
const note = Object.freeze({ m: 62, t: 2, length: .22, v: .68 })
const previous = { ...note, m: 60, t: 1.75 }
const next = { ...note, m: 64, t: 2.25 }
const play = patch => alto(note, { ...breath, previous, next, ...patch })

test('the reed keeps sounding through a slur and speaks again after a break', () => {
  const connected = play({})
  assert.equal(connected.t + connected.length, next.t)
  assert.ok(connected.skip >= .1 && connected.attack < .022)
  assert.ok(connected.detune[0][1] < 0)
  assert.ok(play({ previous: { ...previous, m: 65 } }).detune[0][1] > 0)
  for (const p of [null, { ...previous, m: note.m }, { ...previous, m: 53 },
    { ...previous, length: .075 }, { ...previous, v: .4 }]) {
    const strike = play({ previous: p })
    assert.equal(strike.skip, 0)
    assert.equal(strike.detune[0][1], 0)
  }
  const repeat = play({ next: { ...next, m: note.m } })
  assert.ok(repeat.t + repeat.length + repeat.release < next.t)
  const separated = play({ source: [{ len: .15 }, { len: .15 }] })
  assert.equal(separated.skip, 0)
  assert.ok(separated.length < connected.length * .6)
})

test('the player can slur over metal or separate the same notes over swing', () => {
  assert.ok(play({ style: 'lowriff' }).skip > 0)
  const accent = { ...previous, v: .53 }
  assert.equal(play({ style: 'lowriff', previous: accent }).skip, 0)
  assert.ok(play({ style: 'swing', previous: accent }).skip > 0)
  assert.equal(play({ style: 'swing', previous: { ...accent, v: .42 } }).skip, 0)
})

test('the Dorian opening carries B to D, but a guitarist’s gap stays open', () => {
  const b = { ...note, m: 59, length: .68, v: .9 }
  const d = { ...note, t: b.t + .8, length: .64 }
  const call = { ...breath, beat: .64, style: 'funk', call: true }
  assert.equal(alto(b, { ...call, next: d }).length, d.t - b.t)
  const last = { ...call, previous: b, last: true, index: 2 }
  assert.ok(alto(d, last).skip > 0)
  assert.equal(alto(d, { ...last, source: [{}, {len: 1.06}, {}] }).skip, 0)
})

test('when the next delivery comes later, keep the air up or honour a short accent', () => {
  const context = { ...breath, style: 'gallop', previous: null, next: null }
  const held = alto(previous, context)
  const accent = { ...previous, v: .85 }
  const short = alto(accent, context)
  assert.ok(held.gain.at(-1)[1] > .95)
  assert.ok(short.length + short.release < .25)
  assert.equal(alto(note, { ...context, previous: accent }).skip, 0)
  assert.ok(alto(note, { ...context, previous }).skip > 0)
})

test('the last long note blooms, adds vibrato only after settling, and lets go', () => {
  const long = { ...note, length: .92 }
  const end = alto(long, { ...breath, last: true, previous })
  const motion = end.detune.filter(([t]) => t > .1)
  assert.ok(motion[0][0] > .25 && motion.some(([,c]) => c < -10) && motion.some(([,c]) => c > 8))
  assert.deepEqual(motion.at(-1), [end.length, 0])
  assert.ok(end.gain[1][1] > end.gain[0][1] && end.gain.at(-1)[1] < end.gain[0][1])
  assert.ok(alto(long, breath).detune.every(([,c]) => c === 0))
  assert.ok(alto(note, { ...breath, last: true }).detune.every(([,c]) => c === 0))
})

test('one playable event from the real bank across the whole style catalogue', () => {
  const file = new URL('../../../../../inst/sax.json', import.meta.url)
  const { sr, zones } = JSON.parse(readFileSync(file))
  const layers = new Set()
  for (const style of Object.keys(FAMILY)) for (let m = 49; m <= 80; m++) {
    for (const [v, length] of [[.35,.07],[.83,.25],[.6,4]]) {
      const input = { ...note, m, v, length }
      const e = alto(input, { ...breath, style, previous, last: true })
      assert.equal(e.m, m)
      assert.equal(e.t, input.t)
      assert.ok(e.length > e.attack && e.attack > 0 && e.release > 0 && e.v > 0 && e.v <= 1)
      const samples = zones.filter(z => z.root === e.m && e.v >= z.vlo && e.v < z.vhi)
      assert.equal(samples.length, 2)
      layers.add(samples[0].vlo)
      for (const z of samples) assert.ok(e.skip + 1.02 * (e.length + e.release) < z.len / sr - .06)
      for (const points of [e.gain,e.detune]) {
        assert.equal(points[0][0], 0)
        assert.ok(points.every(([t, x], i) => Number.isFinite(x) && (!i || t > points[i-1][0]) && t <= e.length))
      }
      assert.ok(e.detune.every(([,c]) => Math.abs(c) < 25))
    }
  }
  assert.equal(layers.size, 2)
})
