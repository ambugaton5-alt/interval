'use strict'
// node fixtures.cjs <nam-wasm/library/inputs> <scratch-directory>
// Dry amp test inputs, TONE3000 (MIT). Keep the library and the temporary
// WAVs out of the checkout. Use a fresh output directory for each run.
// https://github.com/tone-3000/nam-wasm/tree/2e5c6e23be653bddaf1b9241a19d7e602207670c/library/inputs
const { readFileSync, writeFileSync, mkdirSync } = require('node:fs')
const { resolve } = require('node:path')
const { createHash } = require('node:crypto')
const assert = require('node:assert/strict')

// Contiguous excerpts in milliseconds. Marks read from the source waveform
// and harmonic peaks, independently of either Interval listener. A separate
// normalized autocorrelation check (60 ms windows, 10 ms hop) measured
// 56.95, 58.96, 60.01 and 55.19, 51.94, 47.90 in the steady parts.
// The returned onsets and cuts (end) are seconds on the WAV's own clock.
const cuts = [
  { id: 'up', source: 'Slide Lead - Guitar.wav', from: 60, to: 1060,
    sha256: '5d2410c1b7058cb53dd94cbbf2b781c048b63bd1023422e193a558a22f674bb8',
    marks: [90, 390, 698], midi: [57, 59, 60] },
  { id: 'down', source: 'Hammer Lead - Guitar.wav', from: 5740, to: 6140,
    sha256: '24a6a75c4d847697109254853d1d8b913918c795cb59c9cac8d90b5dab00d7e9',
    marks: [5760, 5823, 5960], midi: [55, 52, 48] },
  { id: 'silence', from: 0, to: 0, marks: [], midi: [] }
]

function fixtures(inputDir, outDir, {lead = 4, tail = 10} = {}) {
  mkdirSync(outDir, {recursive: true})
  const start = Math.round(lead * 48000)
  const length = start + 48000 + Math.round(tail * 48000)
  return cuts.map(({id, source, sha256, from, to, marks, midi}) => {
    // Chrome's fake capture device takes mono PCM16. All three fixtures
    // have the same duration and zero padding. No resampling or time edits.
    const b = Buffer.alloc(44 + length * 2)
    b.write('RIFF')
    b.writeUInt32LE(b.length - 8, 4)
    b.write('WAVEfmt ', 8)
    b.writeUInt32LE(16, 16)
    b.writeUInt16LE(1, 20)
    b.writeUInt16LE(1, 22)
    b.writeUInt32LE(48000, 24)
    b.writeUInt32LE(96000, 28)
    b.writeUInt16LE(2, 32)
    b.writeUInt16LE(16, 34)
    b.write('data', 36)
    b.writeUInt32LE(length * 2, 40)
    if (source) {
      const raw = readFileSync(resolve(inputDir, source))
      // The two pinned originals have a 44-byte header, mono PCM24 at 48 kHz.
      assert.equal(createHash('sha256').update(raw).digest('hex'), sha256, 'Unexpected DI input: '+source)
      const n = (to - from) * 48
      for (let i = 0; i < n; i++) {
        const x = raw.readIntLE(44 + 3 * (from * 48 + i), 3)
        const fade = Math.min(1, i / 240, (n - 1 - i) / 240) // 5 ms at each cut
        b.writeInt16LE(Math.round(x * fade / 256), 44 + 2 * (start + i))
      }
    }
    const file = resolve(outDir, id + '.wav')
    writeFileSync(file, b)
    const seconds = t => (start + (t - from) * 48) / 48000
    return {id, file, midi: [...midi], onsets: marks.map(seconds), end: source ? seconds(to) : null}
  })
}
module.exports = {fixtures}
if (require.main === module) console.log(JSON.stringify(fixtures(process.argv[2], process.argv[3]), null, 2))
