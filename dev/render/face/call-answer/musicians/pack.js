// Prepare each part away from both the interactive player and the band’s
// planning thread. Keep the library's original attack, tuning and stereo.
import { align, pack, SR } from '../../../../src/ensemble/dsp/bank.mjs'

self.onmessage = ({ data: { meta, part, left, right } }) => {
  const channels = { L: align(left, meta.mark, meta.sr), R: right && align(right, meta.mark, meta.sr) }
  const zones = meta.zones.filter(z => z.part === part && z.hi >= 41 && z.lo <= 90)
  const parts = []
  parts[part] = channels
  const b = pack({ ...meta, zones }, parts, { maxSec: 4.4 })
  if (meta.name === 'sax') for (const z of b.zones) {
    // A soft tongue can take 70 ms to speak. Matching the first 120 ms
    // would turn that gentle attack into a much louder sustained sound.
    const start = z.off + .15 * SR, end = z.off + SR
    let sum = 0
    for (let i = start; i < end; i++) sum += b.L[i] ** 2
    z.rms = Math.sqrt(sum / (end - start)) * z.q
  }
  self.postMessage(b, b.R ? [b.L.buffer, b.R.buffer] : [b.L.buffer])
}
