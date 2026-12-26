// NAM_INPUTS=.../nam-wasm/library/inputs node alignment.mjs
// Offline detector facts only. Use proof.cjs for actual replies in Chrome.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ListenDSP } from '../../../../listen-worklet.js'
import { Core } from '../../../src/ensemble/core.mjs'
import { Both } from '../../../src/ensemble/both.mjs'
import { Careful } from '../../../src/ensemble/careful/careful.mjs'
import { BLOCK } from '../../../src/ensemble/dsp/fx.mjs'
import { fixtures } from './fixtures.cjs'

assert.ok(process.env.NAM_INPUTS, 'Set NAM_INPUTS to nam-wasm/library/inputs')
const asset = ext => readFileSync(new URL('../../../src/ensemble/careful/careful.' + ext, import.meta.url))
const careful = await Careful.make({ wasm: asset('wasm'), numbers: asset('bin') })

function listen(samples, offset, sensitivity) {
  const both = new Both(), pitches = []
  let attacks = 0
  careful.reset()
  const core = new Core({
    makeEar: s => new ListenDSP(48000, { sensitivity: s }),
    send(m) {
      let facts
      if (m.k === 'heard') facts = both.take(m.e, m.zero)
      else if (m.k === 'sound') {
        const notes = careful.push(m.x)
        facts = both.careful(notes, careful.sounding(), careful.now, m.zero)
      } else return
      for (const e of facts) {
        if (e.k === 'attack') attacks++
        if (e.k === 'pitch') pitches.push(e.m)
      }
    }
  })
  core.message({ k: 'listen', on: true, careful: true, sensitivity })
  const left = new Float32Array(BLOCK), right = new Float32Array(BLOCK)
  for (let i = offset; i < samples.length; i += BLOCK)
    core.block(samples.subarray(i, i + BLOCK), left, right)
  return { pitches, attacks }
}

// The 512-frame quick hop, 1024-frame packets and 960-frame careful hop
// realign after 15,360 frames. Move the start by one render block each
// time, taking only silence off the front of the same mono PCM16 WAV.
const alignments = 15360 / BLOCK
const results = [1, 2.5].map(sensitivity => ({
  sensitivity, alignments, exact: {}, missedE: 0, doubledE: 0, doubledA: 0, silenceAttacks: 0
}))
const dir = mkdtempSync(join(tmpdir(), 'interval-alignment-'))
try {
  for (const { id, file, midi } of fixtures(process.env.NAM_INPUTS, dir, { lead: .64, tail: .32 })) {
    const wav = readFileSync(file)
    const samples = Float32Array.from({ length: (wav.length - 44) / 2 }, (_, i) => wav.readInt16LE(44 + i * 2) / 32768)
    for (const row of results) {
      row.exact[id] = 0
      for (let i = 0; i < alignments; i++) {
        const { pitches, attacks } = listen(samples, i * BLOCK, row.sensitivity)
        if (pitches.join() === midi.join()) row.exact[id]++
        if (id === 'silence') row.silenceAttacks += attacks
        if (id === 'up' && pitches.filter(m => m === midi[0]).length > 1) row.doubledA++
        if (id === 'down') {
          const count = pitches.filter(m => m === midi[1]).length
          if (!count) row.missedE++
          if (count > 1) row.doubledE++
        }
      }
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true })
}
console.log(JSON.stringify(results, null, 2))
for (const row of results) {
  assert.equal(row.silenceAttacks, 0)
  assert.equal(row.exact.silence, alignments)
}
