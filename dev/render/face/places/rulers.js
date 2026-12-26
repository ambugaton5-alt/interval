import { sizes } from '../signs.js'

// Each fret occupies one semitone, regardless of physical fret spacing. Lay
// the beginnings of the strings under their actual pitches, including a capo.
export function print(g, P, it, note, kind, at, dest, choosing) {
  const ink = [], { pic: { x, y, w, h }, k } = g
  const p = (a, b) => [g.back(x + w * (g.dir < 0 ? 1 - a : a)), g.up(y + h * b)]
  const u = Math.min(h / 15, w / 44)
  function word(id, text, a, b, size, width, tone = 'ink', serif = false) {
    const weight = serif ? 500 : 610
    const span = P.wide(text, weight + ' 100px ' + (serif ? 'FaceNews' : 'FaceSans') + ', FaceAcc') / 100
    ink.push({ t: 'text', id, text, p: p(a, b), weight, tone, face: serif ? 'serif' : undefined,
      size: Math.min(size * u, width * w / span) / (k * sizes(k).k) })
  }
  function line(id, a, b, c, d, tone, width = 'line', alpha = 1) {
    ink.push({ t: 'line', id, at: [p(a, b), p(c, d)], w: width, a: alpha, tone })
  }
  const name = kind === 'name'
  if (choosing || (name && !dest)) {
    word('ask', choosing ? 'Where shall we start?' : note(at.midi).slice(0, -1), .5, .41, choosing ? 2 : 3.6, .85, 'ink', true)
    word('clue', choosing ? 'Play a note on the neck' : 'Any octave', .5, .68, 1, .8, 'home')
    return ink
  }
  const rows = name ? [dest] : [at, dest].filter(Boolean)
  const first = q => Math.max(it.capo, it.starts[q.s])
  const bottom = Math.min(...rows.map(q => it.midi[q.s] + first(q)))
  const top = Math.max(...rows.map(q => q.midi))
  const step = .55 / Math.max(4, top - bottom)
  const pos = m => .55 + (m - (bottom + top) / 2) * step
  const right = name ? dest : at
  const interval = !dest || name ? null : dest.midi - at.midi
  const title = name ? note(dest.midi) : !dest ? (kind === 'same' ? note(at.midi) + ' on another string' : 'An octave from ' + note(at.midi)) :
    interval ? note(at.midi) + ' to ' + note(dest.midi) + '   ·   One octave' : 'Two paths to ' + note(right.midi)
  word('title', title, .5, .135, 1.65, .89, 'ink', true)
  if (interval === 0) line('join', pos(top), .405, pos(top), .755, 'ink', 'hair', .65)
  if (interval) {
    const a = pos(at.midi), b = pos(dest.midi)
    line('rise', a, .405, a, .58, 'second', 'hair', .72)
    line('octave', a, .58, b, .58, 'second', 'line', .85)
    line('fall', b, .58, b, .755, 'second', 'hair', .72)
    for (let i = 1; i < 12; i++) {
      const x = a + (b - a) * i / 12
      line('half' + i, x, .564, x, .596, 'second', 'hair', .9)
    }
  }
  rows.forEach((q, j) => {
    const v = name ? .53 : j ? .755 : .405, f = first(q), z = it.midi[q.s] + f
    const tone = j || name ? 'colour' : 'home', end = pos(q.midi)
    word('row' + j, 'String ' + (it.n - q.s), .115, v, 1.08, .19, tone)
    word('start' + j, (f ? 'Fret ' + f : 'Open') + '  ·  ' + note(z), .115, v + .106, .78, .19)
    if (z < q.midi) line('string' + j, pos(z), v, end, v, tone, 'firm')
    for (let m = z; m < q.midi; m++) {
      const r = m === z ? .048 : .026
      line('tick' + j + '-' + m, pos(m), v - r, pos(m), v + r, tone, m === z ? 'firm' : 'line')
    }
    ink.push({ id: 'stop' + j, t: 'dot', tone, p: p(end, v), r: u * .35 / k })
    word('pitch' + j, note(q.midi), end + .075, v, 1.25, .116, tone, true)
    word('fret' + j, q.f ? 'Fret ' + q.f : 'Open', end + .075, v + .092, .76, .125)
  })
  if (!dest) word('ask', kind === 'same' ? 'Where can a second string meet it?' : 'Where does the same name come round again?', .5, .76, 1.13, .86, 'ink', true)
  return ink
}
