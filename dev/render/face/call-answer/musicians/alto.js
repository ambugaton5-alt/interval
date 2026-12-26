import { heavy } from './texture.js'

// The Weresax recordings have a real tongue and a steady, straight body.
// Join neighbours on one breath. A new accent or another strike of the
// same note needs the start of the recording again.
function join(a, b, clipped, tight, opening) {
  if (!a || !b || clipped || a.m === b.m || Math.abs(a.m - b.m) > 5) return false
  const space = b.t - a.t
  // A written opening reserves 15% of the beat for string damping.
  // Only bridge that gap when there is no guitarist's rest to honour.
  const connected = opening ? a.length >= .82 * space : a.length >= Math.max(.74 * space, space - .1)
  return space > 0 && space <= 2.55 && connected && b.v - a.v < (tight ? .13 : .22)
}

// A slur settles from the direction the fingers came from. Let the note
// stand straight before a little jaw vibrato on a sustained destination.
function pitch(length, lean, sing) {
  const points = [[0, lean]]
  if (lean) points.push([Math.min(.043, length * .4), 0])
  if (!sing) return points
  const start = Math.min(.34, length * .42)
  const span = length - start
  const depth = Math.min(17, span * 36)
  points.push([start, 0])
  for (let t = .02; t < span - .005; t += .02) {
    const x = t / span
    const wave = Math.sin(2 * Math.PI * t * (4.6 + .35 * x))
    const ease = Math.min(1, t / .18, (span - t) / .14)
    points.push([start + t, depth * ease * (wave - .24)])
  }
  points.push([length, 0])
  return points
}

export function alto(note, context) {
  const { m, t } = note
  const { beat, style, previous, next, last, source, index } = context
  const tight = heavy(style) || style === 'funk'
  const clipped = (n, i) => source[i]?.len < .22 ||
    tight && n?.v >= .75 && n.length < .55 * beat
  const short = clipped(note, index)
  const opening = context.call && !source.length
  const slur = join(previous, note, clipped(previous, index - 1), tight, opening)
  const carry = join(note, next, short, tight, opening)
  const span = next && next.t - t
  const cut = short || next?.m === m
  // On a streamed line the next tongue may still be unknown. Keep the
  // air steady at the end of this note, ready for the next fingering.
  const open = carry || !next && !last && !cut
  let length = Math.min(2.55, note.length)
  let release = last ? .112 : .066
  if (carry) {
    length = Math.min(2.55, span)
    release = .022
  } else {
    if (short) length = Math.min(length, .23 * beat)
    if (span > 0) length = Math.min(length, span * (cut ? .63 : .81))
    if (cut) release = .033
    if (span > 0) release = Math.min(release, .74 * (span - length))
  }
  const weight = slur ? -.043 : tight || m < 54 ? .04 : 0
  const v = Math.max(.32, Math.min(.95, .88 * note.v + weight))
  const crest = previous?.m < m && next?.m < m
  const gain = [[0, slur ? .98 : 1], [.39 * length, crest ? 1.14 : 1.065],
    [.78 * length, open ? 1.03 : .95], [length, open ? .99 : cut ? .92 : .72]]
  const lean = slur ? Math.sign(previous.m - m) * 13 : 0
  const sing = last && !cut && length > (tight && !slur ? .85 : .51)
  return { m, t, length, release, v, gain, detune: pitch(length, lean, sing),
    skip: slur ? .12 : 0, attack: Math.min(slur ? .019 : .004, length * .4) }
}
