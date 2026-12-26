import { plate } from './plate.js'

// Both brackets meet at the same minor triad. The last dominant and tonic
// get a second pass, so the change of key has time to settle.
export function modulation(key = 'C') {
  const p = plate(key, 'Modulation')
  const old = p.name('1'), next = p.name('5')
  const pivot = p.name('6') + 'm', V = p.name('2') + '7'
  const x = i => .08 + i * .12
  function chord(i, title, degrees, heights, t, d, bass = 'ink') {
    p.label(x(i), .09, title, 'title')
    return degrees.map((degree, j) => p.note(x(i), heights[j], degree, t, d,
      j === 0 ? bass : degree === '#4' ? 'aim' : 'ink'))
  }
  const I = (i, t) => chord(i, old, ['1-', '5-', '3'], [.73, .52, .31], t, 1.05, 'home')
  I(0, 0)
  const dominant = chord(1, next + '7', ['5-', '7-', '4'], [.686, .48, .265], 1.1, .95)
  const tonic = I(2, 2.1)
  p.line(dominant[2], tonic[2], 'home')
  chord(3, pivot, ['6-', '1', '3'], [.655, .485, .31], 3.2, .95)
  let first
  for (const [i, t] of [[4, 4.2], [6, 6.5]]) {
    const a = chord(i, V, ['2-', '6-', '1', '#4'], [.765, .596, .427, .258], t, .95)
    const b = chord(i + 1, next, ['5-', '7-', '2', '5'], [.735, .566, .397, .228],
      t + 1, i === 4 ? 1.25 : 1.85, 'change')
    first ??= a[3]
    p.line(a[3], b[3], 'change')
  }
  function bracket(left, right, title, role) {
    const mid = (left + right) / 2
    p.rule(left, .89, mid - .09, .89, role)
    p.rule(mid + .09, .89, right, .89, role)
    p.label(mid, .89, title + ' major', 'title')
  }
  bracket(x(0), x(3), old, 'home')
  bracket(x(3), x(7), next, 'change')
  p.rule(x(0), .824, x(0), .89, 'home')
  p.rule(x(3), .752, x(3), .89)
  p.rule(x(7), .824, x(7), .89, 'change')
  const picture = p.finish(
    'Which note in ' + V + ' lies outside ' + old + ' major?',
    first.name + '. Listen for ' + p.name('4') + ' falling to ' + p.name('3') + ' at first, then ' + first.name + ' rising to ' + next + '.',
    [pivot + ' belongs to both keys. It’s vi in ' + old + ' major and ii in ' + next + ' major.',
     'One ' + V + ' could point to ' + next + ' for a moment.',
     'Here the phrase ends on ' + next + ', then ' + V + ' brings us there again. ' + next + ' is home now.'])
  return { ...picture, answerId: first.id }
}

// The shared pitch is one sustained note. Its string stays occupied when
// the outer voices strike again. Height measures semitones on both sides.
export function mediants(key = 'C') {
  const p = plate(key, 'Chromatic mediants')
  const y = degree => .5 - .08 * (p.midi(degree) - p.midi('1') - 3.5)
  const a = p.note(.278, y('1'), '1', 0, 1.95, 'home')
  const held = p.note(.5, y('3'), '3', 0, 4.45, 'aim')
  const b = p.note(.278, y('5'), '5', 0, 1.95, 'home')
  const c = p.note(.722, y('7-'), '7-', 2, 2.45, 'change')
  const d = p.note(.722, y('#5'), '#5', 2, 2.45, 'change')
  for (const [low, high] of [[a, b], [c, d]]) {
    p.line(low, high, low.role)
    p.line(high, held, low.role)
    p.line(held, low, low.role)
  }
  p.label(.123, .5, a.name + ' major', 'title')
  p.label(.877, .5, held.name + ' major', 'title')
  p.label(.5, .116, 'Up a semitone')
  p.label(.5, .884, 'Down a semitone')
  const picture = p.finish(
    'Which note can ring through ' + a.name + ' major and ' + held.name + ' major?',
    held.name + '. The third of the first chord becomes the root of the second.',
    ['Take the bass down from ' + a.name + ' to ' + c.name + ' while ' + b.name + ' climbs to ' + d.name + '.',
     'The roots are a major third apart. Both chords are major, with just one note in common.',
     'Try two minor chords a third apart. They can be chromatic mediants too.'])
  return { ...picture, answerId: held.id }
}

// E through F♯ need the higher register to put all six pitches on distinct
// strings. The two separate groups keep exactly those octaves throughout.
export function upper(key = 'C') {
  const p = plate(key, 'Upper structures')
  const high = p.midi('1') < 55
  const triad = high ? ['9', '#11', '13'] : ['2', '#4', '6']
  const shell = high ? ['1', '3', 'b7'] : ['1-', '3-', 'b7-']
  const top = p.name('2') + ' major', base = p.name('1') + '7'
  const result = p.name('1') + '13(♯11)'
  function group(degrees, y, role, t, d, start, step) {
    return degrees.map((degree, i) => p.note(start + i * step, y, degree, t, d, role))
  }
  group(triad, .29, 'change', 0, 1.45, .11, .11)
  group(shell, .71, 'home', 1.5, 1.45, .11, .11)
  p.label(.22, .10, top, 'title')
  p.label(.22, .90, base + ' shell', 'title')
  p.rule(.39, .5, .555, .5)
  p.rule(.532, .455, .555, .5)
  p.rule(.532, .545, .555, .5)
  p.label(.472, .34, result, 'title')
  const upper = group(triad, .315, 'change', 3, 2.6, .64, .125)
  const lower = group(shell, .685, 'home', 3, 2.6, .64, .125)
  p.rule(.585, .5, .945, .5)
  upper.forEach((q, i) => p.label(q.x, .11, ['9', '♯11', '13'][i], 'title'))
  lower.forEach((q, i) => p.label(q.x, .89, ['1', '3', '♭7'][i], 'title'))
  const picture = p.finish(
    'Which note in ' + top + ' gives ' + base + ' its ♯11?',
    upper[1].name + '. It’s the third of ' + top + '.',
    ['Keep the root, third and flat seventh of ' + base + ' underneath.',
     'Add the whole ' + top + ' triad. ' + upper[0].name + ' supplies the ninth and ' + upper[2].name + ' the thirteenth.',
     'That ' + top + ' triad is the upper structure in ' + result + '.'])
  return { ...picture, answerId: upper[1].id }
}
