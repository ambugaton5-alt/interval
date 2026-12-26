// NAM_INPUTS=.../nam-wasm/library/inputs nice -n 15 node hearing-lab.mjs
// Only the two pinned, MIT-licensed dry recordings. No output audio.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { ListenDSP } from '../../../../listen-worklet.js'
import { Core } from '../../../src/ensemble/core.mjs'
import { Both } from '../../../src/ensemble/both.mjs'
import { Careful } from '../../../src/ensemble/careful/careful.mjs'
import { BLOCK } from '../../../src/ensemble/dsp/fx.mjs'

assert.ok(process.env.NAM_INPUTS, 'Set NAM_INPUTS to nam-wasm/library/inputs')
function input(name, digest) {
  const b = readFileSync(join(process.env.NAM_INPUTS, name + ' Lead - Guitar.wav'))
  assert.equal(createHash('sha256').update(b).digest('hex'), digest)
  return Float32Array.from({ length: (b.length - 44) / 3 }, (_, i) => b.readIntLE(44 + i * 3, 3) / 2 ** 23)
}
const slide = input('Slide', '5d2410c1b7058cb53dd94cbbf2b781c048b63bd1023422e193a558a22f674bb8')
const hammer = input('Hammer', '24a6a75c4d847697109254853d1d8b913918c795cb59c9cac8d90b5dab00d7e9')

// All times in ms on the original files. Each mark gives approximate attack,
// pitch, and a steady window centre for an independent waveform check.
// The glide has two pitch landmarks. No second pick is assumed there.
const cases = [
  { name: 'idle', x: hammer, from: 0, to: 350, marks: [] },
  { name: 'idle alone', x: hammer.subarray(0, 350 * 48), from: 0, to: 350, marks: [] },
  { name: 'zero', x: new Float32Array(350 * 48), from: 0, to: 350, marks: [] },
  { name: 'rising', x: slide, from: 5180, to: 7390,
    marks: [[5220, 57, 5280], [5520, 59, 5610], [5840, 60, 6110]] },
  { name: 'soft C', x: slide, from: 15100, to: 15750, marks: [[15180, 60, 15260]] },
  { name: 'glide', x: slide, from: 9670, to: 10300, marks: [[9720, 62, 9770], [9880, 64, 9990]] },
  { name: 'two picks', x: slide, from: 14160, to: 14820, marks: [[14210, 64, 14300], [14520, 64, 14600]] },
  { name: 'G E C', x: hammer, from: 4440, to: 4760,
    marks: [[4450, 55, 4500], [4570, 52, 4600], [4680, 48, 4720]] },
  { name: 'B G E', x: hammer, from: 8600, to: 8950,
    marks: [[8620, 59, 8660], [8720, 55, 8780], [8850, 52, 8900]] }
]

// Normalized autocorrelation. Use the earliest strong peak in a 60 ms
// window. This code reads no detector output or expected pitch.
function pitch(x, centre) {
  const a = x.subarray((centre - 30) * 48, (centre + 30) * 48)
  const score = []
  for (let lag = 0; lag <= 640; lag++) {
    let cross = 0, energy = 0
    for (let j = lag; j < a.length; j++) {
      const u = a[j], v = a[j - lag]
      cross += u * v
      energy += u * u + v * v
    }
    score.push(2 * cross / energy)
  }
  const limit = .9 * Math.max(...score.slice(60))
  const k = score.findIndex((v, i) => i >= 60 && v >= limit && v >= score[i - 1] && v > score[i + 1])
  assert.ok(k > 0 && score[k] > .7, 'Unclear pitch at ' + centre)
  return Number((69 + 12 * Math.log2(48000 / k / 440)).toFixed(2))
}

function db(x, from, to) {
  const a = x.subarray(from * 48, to * 48)
  const power = a.reduce((s, v) => s + v * v, 0) / a.length
  return power ? Number((10 * Math.log10(power)).toFixed(1)) : '-Infinity'
}

for (const { name, x, from, to, marks } of cases) {
  const reference = marks.map(([, expected, centre]) => {
    const m = pitch(x, centre)
    assert.equal(Math.round(m), expected)
    return m
  })
  console.log(JSON.stringify({ name, reference, rmsDbFS: db(x, from, to) }))
}
console.log(JSON.stringify({ heldC: [6590, 7030, 7330].map(t => pitch(slide, t)),
  pickRmsDbFS: [14180, 14220, 14500, 14520].map(t => db(slide, t, t + 20)) }))

const asset = ext => readFileSync(new URL('../../../src/ensemble/careful/careful.' + ext, import.meta.url))
const careful = await Careful.make({ wasm: asset('wasm'), numbers: asset('bin') })
function replay(samples, start) {
  const both = new Both(), events = [], strikes = []
  careful.reset()
  const core = new Core({
    makeEar: s => new ListenDSP(48000, { sensitivity: s }),
    send(m) {
      if (m.k === 'heard') events.push(...both.take(m.e, m.zero))
      if (m.k === 'sound') {
        const notes = careful.push(m.x)
        strikes.push(...notes.map(n => ({ t: start + n.t * 1000, m: n.m, sure: n.sure })))
        events.push(...both.careful(notes, careful.sounding(), careful.now, m.zero))
      }
    }
  })
  core.message({ k: 'listen', on: true, careful: true, sensitivity: 2.5 })
  const l = new Float32Array(BLOCK), r = new Float32Array(BLOCK)
  for (let i = 0; i < samples.length; i += BLOCK) core.block(samples.subarray(i, i + BLOCK), l, r)
  // A correction for the same id belongs to the same attack.
  const attacks = new Map()
  for (const e of events) {
    if (e.k === 'attack') attacks.set(e.id, { t: start + e.f / 48 })
    const a = attacks.get(e.id)
    if (e.k === 'pitch' && a) a.m = e.m
    if (e.k === 'release' && a) a.end = start + e.f / 48
  }
  return { attacks: [...attacks.values()].sort((a, b) => a.t - b.t), strikes }
}

const trials = 12
for (const { name, x, from, to, marks } of cases) {
  const inWindow = n => n.t >= from && n.t < to
  const exact = a => a.length === marks.length &&
    a.every((n, i) => n.m === marks[i][1] && Math.abs(n.t - marks[i][0]) <= 75)
  for (const gainDb of [-12, 0, 6]) {
    const gain = 10 ** (gainDb / 20)
    const row = { name, gainDb, trials, careful: 0, exact: 0, covered: 0, attacks: 0, lines: {} }
    if (name === 'rising') row.held = 0
    for (let i = 0; i < trials; i++) {
      // 37 is coprime to the 120 render blocks in the shared detector
      // cycle. Vary the start in the preceding material, keeping each
      // phrase and its original neighbours intact. Pad before file start.
      const first = (from - 320) * 48 - (37 * i % 120) * BLOCK
      const n = Math.ceil(((to + 320) * 48 - first) / BLOCK) * BLOCK
      const samples = new Float32Array(n)
      for (let j = 0; j < n; j++) {
        samples[j] = (x[first + j] ?? 0) * gain
        assert.ok(Math.abs(samples[j]) < 1)
      }
      const { attacks, strikes } = replay(samples, first / 48)
      const selected = attacks.filter(inWindow)
      const notes = selected.filter(a => a.m != null)
      row.attacks += selected.length
      if (exact(strikes.filter(inWindow))) row.careful++
      if (exact(notes)) row.exact++
      // A transient may be dated just outside a window. Report coverage
      // separately from exact sequences. A doubled note still fails exact.
      if (marks.length && marks.every(([t, m]) => attacks.some(a => a.m === m && Math.abs(a.t - t) <= 75)))
        row.covered++
      if (gainDb === 0 && i === 0) {
        const near = n => n.t >= from - 75 && n.t < to + 75
        row.first = {
          careful: strikes.filter(near).map(n => [Math.round(n.t), n.m, n.sure]),
          both: attacks.filter(near).map(n => [Math.round(n.t), n.m, Math.round(n.end)])
        }
      }
      if (name === 'rising' && notes.some(a => a.m === 60 && Math.abs(a.t - 5840) <= 75 && a.end >= 7300)) row.held++
      const line = notes.map(a => a.m).join(' ') || 'none'
      row.lines[line] = (row.lines[line] || 0) + 1
    }
    console.log(JSON.stringify(row))
    if (name === 'zero') assert.equal(row.attacks, 0)
  }
}
