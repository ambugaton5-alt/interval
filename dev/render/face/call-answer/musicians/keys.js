import { chord, guides } from '../../../../src/ensemble/theory.mjs'
import { heavy } from './texture.js'
import { tradition } from './human.js'

// One quieter finger under the destination. Leave the bass its register.
// Prefer the third or seventh. If the harmony turns, keep only a common tone.
function below(m, symbol, next, electric, from, scale) {
  if (!symbol) return
  const c = chord(symbol)
  if (c.nc || !c.pcs.has(m % 12)) return
  const after = next && next !== symbol ? chord(next) : null
  const guide = guides(c)
  const spans = electric ? [4, 3, 5, 7, 9, 8, 6] : [9, 8, 4, 3, 5, 7, 6]
  if (from != null) spans.sort((a,b) => Math.abs(m-a-from) - Math.abs(m-b-from))
  let other
  for (const span of spans) {
    const key = m - span
    if (key < (electric ? 52 : 50) || (after && !after.pcs?.has(key % 12))) continue
    if (scale && !scale.has(key % 12)) continue
    const tone = c.tones.find(p => p.pc === key % 12)
    if (!tone) continue
    if (guide.includes(tone.deg)) return key
    other ??= key
  }
  return other
}

// The hammer owns the accent. The fingers own the gap. Keep the melody's
// original attack on the band's clock, including a syncopation or a pickup.
export function keys(note, context) {
  const { m, t } = note
  const { instrument, previous, next, beat, last, source, index } = context
  const electric = instrument === 'ep'
  const riff = heavy(context.style)
  const changes = context.nextChord && context.chord !== context.nextChord
  const gap = next?.t - t
  const repeat = next?.m === m
  const crest = previous?.m < m && next?.m < m
  const clipped = source[index]?.len * beat < Math.min(.18 * beat, .55 * note.length) ||
    riff && !last && note.length < .55 * beat && note.v >= .72
  const weight = crest ? .047 : previous?.m === m ? -.035 : last ? -.022 : 0
  const v = Math.max(.27, Math.min(.96, .065 + note.v * (electric ? .88 : .82) + weight))
  let length = note.length
  let release = electric ? .12 : Math.max(.12, .21 - (m - 60) * .002)
  if (clipped) length = Math.min(length, .22 * beat)
  if (gap > 0) {
    // A short pedal catch joins a slurred pair. Lift before striking
    // the same key again, a leap, or a change of harmony.
    const join = !repeat && !changes && !clipped && Math.abs(m - next.m) <= 4 && length >= .78 * gap
    if (join) {
      length = gap + Math.min(.1 * gap, electric ? .008 : .023)
      release = Math.min(release, .4 * gap)
    } else {
      length = Math.min(length, gap * (repeat ? .72 : .84))
      release = Math.min(release, gap - length + .012)
    }
  }
  if (clipped || changes) release = Math.min(release, .07)
  if (riff && !last) release = Math.min(release, .09)
  const genre = tradition(context.style)
  // The player's swing changes with tempo. Leave the band's onsets alone.
  // Give the upbeat only its share of the beat before a fresh key attack.
  if (note.answer && genre === 'swing' && !last && note.offbeat) {
    const z = (Math.max(102, Math.min(300, 60/beat)) - 193.92) / 46.93
    const ratio = 2 ** (.34 - .14*z)
    length = Math.min(length, beat / (1+ratio))
  }
  const line = [{ m, t, length, v, release }]
  // A separate lower finger can trace a second line. A light opening
  // shell moves to the nearest available guide at a long resolution.
  if (note.answer && index === 0 && context.total >= 4 && length >= .32*beat &&
      !clipped && !changes && ['swing','soul','latin'].includes(genre)) {
    const inner = below(m, context.chord, context.nextChord, electric, null, context.scale)
    if (inner != null) line.push({ m: inner, t: t+.009, v: v*.53,
      length: length*.60, release: Math.min(release*.5,.075) })
  }
  if (!last || source.length < 2 || length < Math.max(.21, .5 * beat)) return line
  const key = below(m, context.chord, context.nextChord, electric, note.inner, context.scale)
  if (key != null) {
    const delay = electric ? .006 : .012
    line.push({ m: key, t: t + delay, length: length * (electric ? .56 : .74) - delay,
      v: v * .62, release: Math.min(release * .7, length * .24) })
  }
  return line
}
