// The existing model knows *single lines* by horn players and guitarists.
// It can favour one transition among playable answers. It never supplies
// the motif, the number of attacks, the harmony or a recording to quote.
import { Fluent, GRID, place, lengthOf, soft } from '../../../../src/ensemble/fluent/fluent.mjs'
import { mod } from '../../../../src/ensemble/theory.mjs'
import { heavy } from './texture.js'

let promise
export function study() {
  return promise ??= fetch(new URL('../../../../src/ensemble/fluent/fluent.bin', import.meta.url))
    .then(r => r.ok ? r.arrayBuffer() : null)
    .then(b => b && new Fluent(b))
    .catch(() => { promise = null; return null })
}

export function tradition(style) {
  if (/^(swing|jazzwaltz)$/.test(style)) return 'swing'
  if (/^(shuffle|slowblues|heavyblues)$/.test(style)) return 'blues'
  if (/^(bossa|samba|salsa|cumbia|rumba|dembow)$/.test(style)) return 'latin'
  if (/^(funk|disco|afrobeat|ska|reggae|hiphop|gfunk|acid|house|trap|lofi)$/.test(style)) return 'funk'
  if (/^(neosoul|soul68|gospel|motown|citypop)$/.test(style)) return 'soul'
  if (/^(math58|prog|prog70s|lowriff|jazzmetal|melodicprog|djent|thall)$/.test(style)) return 'prog'
  if (heavy(style)) return 'metal'
  return /^(country|bluegrass|folk|twostep|celtic|ballad)$/.test(style) ? 'folk' : 'rock'
}

// See PLAYING.md for the measurements, their populations and limits.
export const family = style => ({
  swing: 'swing', blues: 'rock', latin: 'latin', funk: 'funk', soul: 'funk',
  prog: 'rock', metal: 'rock', folk: 'folk', rock: 'rock'
})[style]

// Nearest grid cell for conditioning only. The actual attacks are untouched.
export function position(beat) {
  const q = beat * 24, base = Math.floor(beat) * 24
  return base + [...GRID, 24].reduce((a, b) =>
    Math.abs(q - base - a) <= Math.abs(q - base - b) ? a : b)
}

export const bits = pcs => Float32Array.from({ length: 12 }, (_, i) => +pcs.has(i))
export const harmony = c => ({ root: c.root ?? -1,
  tones: bits(new Set(c.tones.filter(t => !/9|11|13/.test(t.deg)).map(t => t.pc))) })

// Advance only the paths retained after the previous decision. No work in
// the audio callback. The model was trained on four quarter-note pulses.
export function transitions(f, path, i, slots, how) {
  if (!f || !i || !slots[i].commonTime || !slots[i-1].commonTime) return {}
  const { q, under, v, beats } = slots[i-1], to = slots[i]
  const m = path.line.at(-1), prev = slots[i-2]
  const n = { q, m, a: v, first: !path.h }
  if (path.h) {
    n.slot = Math.min(7, Math.max(0, Math.floor(q / 24) - Math.floor(prev.q / 24))) * 12 + place(q)
    n.iv = Math.max(-14, Math.min(14, m - path.line.at(-2)))
    n.len = lengthOf(prev.beats)
  }
  const h = f.hear(path.h || f.start(), n, under, how.scale, how)
  const p = f.land(m, q, Math.max(q, to.q), to.under, to.after, how.scale)
  return { h, odds: soft(f.move(h, p, lengthOf(beats))) }
}

// How much of the available last note to use. Never fill a rest. Compare
// the player's release with the median and upper quartile of real endings.
const endings = { swing: [.60,1.08], rock: [.60,1.42], funk: [.50,1.40], folk: [.62,1.60], latin: [.89,2] }
export function closure(style, source, horn) {
  const [middle, upper] = endings[family(style)]
  const held = Math.min(1, Math.max(0, (source.at(-1).len || middle) - .25))
  return middle + (upper - middle) * Math.min(1, held + (horn ? .33 : 0))
}

// Density of comping strokes on the two inner sixteenths relative to
// those on the pulse or the eighth. GuitarSet, six guitarists. This is
// supporting rhythm evidence, never a claim about which solo pitches fit.
const strokes = { funk: [931,393,866,386], rock: [1261,155,993,249], bossa: [717,5,798,9] }
export function weight(style, q) {
  const bin = mod(Math.round(q / 6), 4)
  const hist = strokes[style]
  if (!hist) return bin === 0 ? 1 : bin === 2 ? .7 : .35
  return hist[bin] / Math.max(...hist)
}

// Relative accent tendencies in 120 saxophone and trumpet solos. The
// conversion from effect size to velocity is deliberately small.
export function inflection({ first, beats, leap, q }) {
  const off = mod(q, 24)
  const crosses = off > 0 && beats * 24 > 24 - off
  return .10 * ((first ? .49 : 0) + (beats >= 1 ? .29 : 0) +
    (crosses ? .25 : 0) + (leap >= 5 ? .12 : 0))
}

// From profile.mjs. Pool step and run. A split did not improve prediction
// on unseen guitarists. Use this only where the reply takes up their line.
export const motion = [
  [561,217,74,47,11,284,79,30,25],
  [444,1358,571,68,31,1033,253,105,29],
  [194,472,219,69,6,288,439,79,24],
  [134,101,63,19,4,112,101,172,205]
]
function bin(step) {
  const x = Math.abs(step)
  return !x ? 0 : x <= 2 ? 1 : x <= 4 ? 2 : x <= 7 ? 3 : 4
}
export function continuation(last, step) {
  const row = motion[Math.min(3, bin(last))]
  const column = bin(step) + (step * (last || 1) < 0 ? 4 : 0)
  return Math.log((row[column] + 1) / (Math.max(...row) + 1))
}

// Weimar intensity profiles conditional on pitch contour (Abeßer & Frieler,
// Table 7). Apply the average shape gently. Never overwrite the guitar accent.
const intensity = [
  [24.5,7.2,7.8,19.1,41.3], [10.6,30.1,7.9,13.7,37.7], [16.9,7.4,23.6,11,41.2],
  [14.7,16.3,11.7,28.5,28.8], [14.1,10.1,8.3,9.5,57.9]
]
export function contour(line, i) {
  if (line.length < 4) return 0
  const median = a => {
    a.sort((x,y) => x-y)
    return (a[a.length >> 1] + a[(a.length-1) >> 1]) / 2
  }
  const n = Math.round(line.length / 4)
  const a = median(line.slice(0,n)), b = median(line.slice(n,-n)), c = median(line.slice(-n))
  const eps = .1 * (Math.max(...line) - Math.min(...line))
  const shape = b > Math.max(a,c) + eps ? 1 : b < Math.min(a,c) - eps ? 2 :
    c > a + eps ? 3 : a > c + eps ? 4 : 0
  const [,arch,valley,up,down] = intensity[shape]
  const x = i * 2 / (line.length - 1) - 1
  return .0015 * ((up-down) * x + (arch-valley) * (1 - 2 * Math.abs(x)))
}
