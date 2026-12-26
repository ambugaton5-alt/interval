// A pair of fret distances, two turns of a wheel, a climb folded into a chord.
import { plate } from './plate.js'

// A pitch in one of the two scales can take either spelling. Keep the first
// when both are equally simple, but spare the player a double accidental.
function simpler(p, a, b) {
  return p.name(a).length <= p.name(b).length ? a : b
}

export function diminished(key = 'C') {
  const p = plate(key, 'Diminished scale')
  const steps = ['1', simpler(p, 'b2', '#1'), simpler(p, 'b3', '#2'), '3',
    simpler(p, '#4', 'b5'), '5', '6', 'b7', '8']
  const start = p.name('1'), next = p.name(steps[2])
  const x = fret => .068 + fret * .072
  p.label(.5, .095, 'Frets above ' + start, 'title')
  p.rule(x(0), .765, x(12), .765, 'quiet')
  for (let fret = 0; fret <= 12; fret++) {
    const role = fret % 3 ? 'quiet' : 'home'
    p.rule(x(fret), .735, x(fret), .795, role)
    p.label(x(fret), .884, String(fret), role)
  }
  let last
  for (const [i, degree] of steps.entries()) {
    const fret = p.midi(degree) - p.midi('1')
    const q = p.note(x(fret), i%2 ? .28 : .57, degree, i*.45, i === 8 ? .95 : .41, i%2 ? 'tone' : 'home')
    if (last) p.line(last, q, i%2 ? 'home' : 'quiet')
    last = q
  }
  return { ...p.finish(
    'From ' + start + ', climb a half step, then a whole step. Where do you land?',
    next + '. One fret, then two more.',
    ['Play that pair of steps four times on one string. Eight notes, then ' + start + ' again an octave up.',
     'Start on ' + p.name(steps[1]) + ' instead and the whole step comes first.',
     'Slide the pattern up three frets. The same scale now starts on ' + next + '.']
  ), answerId: 2 }
}

export function whole(key = 'C') {
  const p = plate(key, 'Whole-tone scale')
  const first = ['1', '2', '3', simpler(p, '#4', 'b5'), simpler(p, '#5', 'b6'), simpler(p, '#6', 'b7')]
  const second = [simpler(p, 'b2', '#1'), simpler(p, 'b3', '#2'), '4', '5', '6', simpler(p, '7', 'b8')]
  // Twelve positions in each ring, one for each fret. Play alternate positions.
  for (const [j, degrees] of [first, second].entries()) {
    const x = j ? .745 : .255, role = j ? 'change' : 'home'
    const at = (fret, r) => {
      const angle = fret * Math.PI / 6
      return [x + r*.115*Math.sin(angle), .5 - r*.33*Math.cos(angle)]
    }
    p.label(x, .5, 'From ' + p.name(degrees[0]), 'title')
    const ring = degrees.map((degree, i) => {
      const fret = 2*i + j
      p.rule(...at(fret+1, .94), ...at(fret+1, 1.06), 'quiet')
      return p.note(...at(fret, 1), degree, j*3.3 + i*.44, i===5 ? .74 : .4, role)
    })
    ring.forEach((q, i) => p.line(q, ring[(i+1)%6], role))
  }
  p.label(.5, .5, 'One fret up', 'title')
  return { ...p.finish(
    'What’s the nearest note above ' + p.name('1') + ' in the same whole-tone scale?',
    p.name('2') + '. Every step is two frets, all the way round.',
    ['Play the first six notes on one string. Move the whole shape up one fret and every note changes.',
     'Move up one more fret and you’re back to the first six, starting on ' + p.name('2') + '.',
     'Those two rings account for all twelve notes.']
  ), answerId: 1 }
}

export function fourths(key = 'C') {
  const p = plate(key, 'Quartal harmony')
  const degrees = ['1-', '4-', 'b7-', 'b3']
  p.label(.26, .095, 'One at a time', 'title')
  p.label(.845, .095, 'Together', 'title')
  const climb = degrees.map((d, i) =>
    p.note(.1 + .16*i, .85 - .2*i, d, .62*i, .56, i ? 'tone' : 'home'))
  const stack = climb.map((q, i) => p.note(.845, q.y, degrees[i], 2.7, 2, q.role))
  for (let i = 0; i < climb.length; i++) {
    p.line(climb[i], stack[i], 'quiet')
    if (i) {
      p.line(climb[i-1], climb[i], 'home')
      p.line(stack[i-1], stack[i], 'home')
    }
  }
  const bass = p.name('1'), middle = p.name('4'), seventh = p.name('b7')
  return { ...p.finish(
    'Which note sits two perfect fourths above ' + bass + '?',
    seventh + '. First ' + bass + ' to ' + middle + ', then ' + middle + ' to ' + seventh + '.',
    ['Each climb takes five frets on one string. Two climbs make a minor seventh.',
     'Add one more fourth to reach ' + p.name('b3') + '. Now play all four notes together.',
     'That’s quartal harmony. Sing ' + seventh + ' while the chord rings.']
  ), answerId: 2 }
}
