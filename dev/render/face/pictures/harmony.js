// The sounding voicing is the picture. Lists run from the bass up so that
// connecting a pair of pieces also identifies the two notes to follow.
import { plate } from './plate.js'

function stack(p, x, t, tones, d = 1.65) {
  return tones.map(([degree, y, role = 'ink']) => p.note(x, y, degree, t, d, role))
}

function heading(p, x, chord, numeral) {
  p.label(x, .09, chord, 'title')
  p.label(x, .91, numeral, 'quiet')
}

function trace(p, notes, role = 'ink') {
  for (let i = 1; i < notes.length; i++) p.line(notes[i - 1], notes[i], role)
}

export function cadences(key = 'C') {
  const p = plate(key, 'Four cadences')
  const I = [['1', .76, 'home'], ['3', .60], ['5', .44], ['8', .245, 'tone']]
  const IV = [['4', .76], ['6', .54], ['8', .245, 'tone']]
  const V = [['5-', .76], ['2', .60], ['5', .44], ['7', .288, 'tone']]
  const vi = [['6-', .76, 'change'], ['3', .60], ['6', .44], ['8', .245, 'tone']]
  const pairs = [
    ['Perfect', V, I, 'V', 'I'],
    ['Plagal', IV, I, 'IV', 'I'],
    ['Half', I, V, 'I', 'V'],
    ['Deceptive', V, vi, 'V', 'vi']
  ]
  for (const [i, [title, from, to, a, b]] of pairs.entries()) {
    const centre = (i + .5) / pairs.length
    const left = centre - .06, right = centre + .06
    const start = i * 3.1
    if (i) p.rule(i / 4, .085, i / 4, .915, 'quiet')
    p.label(centre, .09, title, 'title')
    const first = stack(p, left, start, from, 1.05)
    const last = stack(p, right, start + 1.1, to, 1.45)
    p.line(first.at(-1), last.at(-1))
    p.label(left, .915, first[0].name + ' · ' + a)
    p.label(right, .915, last[0].name + (to === vi ? 'm' : '') + ' · ' + b)
  }
  const home = p.name('1'), minor = p.name('6') + 'm'
  return p.finish(
    'Which two endings make the same upward move on top?',
    'The first and fourth, perfect and deceptive. Both climb from ' + p.name('7') + ' to ' + home + '.',
    ['Listen for the bass taking the perfect cadence home to ' + home + ' and the deceptive one to ' + minor + '.',
     'The plagal cadence comes home from ' + p.name('4') + '.',
     'The half cadence stops on ' + p.name('5') + ' and leaves the question open.']
  )
}

export function secondary(key = 'C') {
  const p = plate(key, 'Secondary dominant')
  const ii = p.name('2') + 'm7', applied = p.name('2') + '7', target = p.name('5')
  heading(p, .15, ii, 'ii7')
  heading(p, .50, applied, 'V7 of V')
  heading(p, .85, target, 'V')
  const a = stack(p, .15, 0, [['2-', .79], ['6-', .635], ['1', .48], ['4', .325, 'tone']])
  const b = stack(p, .50, 1.8, [['2-', .79], ['6-', .635], ['1', .48], ['#4', .275, 'change']])
  const c = stack(p, .85, 3.6, [['5-', .76], ['7-', .60], ['2', .44], ['5', .225, 'tone']])
  trace(p, [a[3], b[3], c[3]])
  return p.finish(
    'Which note in ' + applied + ' points straight at ' + target + '?',
    p.name('#4') + '. It sits one fret below ' + target + '.',
    ['Raise the third of ' + ii + ' from ' + p.name('4') + ' to ' + p.name('#4') + ' and the other three notes can stay put.',
     'That gives you ' + applied + ', the dominant of ' + target + '.',
     'Sing the top line to hear ' + target + ' take the place of home for a moment.']
  )
}

export function borrowed(key = 'C') {
  const p = plate(key, 'Borrowed chord')
  const home = p.name('1'), major = p.name('4'), minor = major + 'm'
  heading(p, .15, major, 'IV')
  heading(p, .50, minor, 'iv')
  heading(p, .85, home, 'I')
  const a = stack(p, .15, 0, [['4', .60], ['6', .375, 'tone'], ['8', .22]])
  const b = stack(p, .50, 1.8, [['4', .60], ['b6', .43, 'change'], ['8', .22]])
  const c = stack(p, .85, 3.6, [['1', .79, 'home'], ['3', .635], ['5', .485, 'tone'], ['8', .22]])
  trace(p, [a[2], b[2], c[3]], 'quiet')
  trace(p, [a[1], b[1], c[2]])
  p.line(a[0], b[0], 'quiet')
  return p.finish(
    'Which note turns ' + major + ' into ' + minor + '?',
    p.name('6') + ' drops one fret to ' + p.name('b6') + '.',
    [home + ' major borrows ' + minor + ' from ' + home + ' minor.',
     'Keep singing the high ' + home + ' through all three chords.',
     'Now follow the middle voice down, ' + p.name('6') + ' to ' + p.name('b6') + ' to ' + p.name('5') + '.']
  )
}

// The two guides exchange chord functions when the bass moves a tritone.
// Place the function beside the pitch rather than next to the chord name.
function guide(p, note, job) {
  p.label(note.x + .05, note.y + .082, job, 'quiet')
}

export function tritone(key = 'C') {
  const p = plate(key, 'Tritone substitution')
  const V = p.name('5') + '7', sub = p.name('b2') + '7', home = p.name('1')
  heading(p, .14, V, 'V7')
  heading(p, .48, sub, '♭II7')
  heading(p, .82, home, 'I')
  const a = stack(p, .14, 0, [['5-', .625], ['7-', .47, 'tone'], ['4', .24, 'tone']])
  const b = stack(p, .48, 1.8, [['b2-', .74, 'change'], ['b1', .47, 'tone'], ['4', .24, 'tone']])
  const c = stack(p, .82, 3.6, [['1-', .795, 'home'], ['1', .44], ['3', .285]])
  guide(p, a[2], '7th')
  guide(p, a[1], '3rd')
  guide(p, b[2], '3rd')
  guide(p, b[1], '7th')
  for (let i = 0; i < 3; ++i) trace(p, [a[i], b[i], c[i]])
  return p.finish(
    'How can ' + sub + ' take the place of ' + V + '?',
    'The two upper notes stay on the very same pitches and trade jobs.',
    [p.name('7') + ' becomes ' + p.name('b1') + ' on paper.',
     'Listen for it rising to ' + home + ' as ' + p.name('4') + ' falls to ' + p.name('3') + '.',
     'The new bass has only one fret to travel, from ' + p.name('b2') + ' down to ' + home + '.']
  )
}

export function guides(key = 'C') {
  const p = plate(key, 'Guide tones through ii–V–I')
  const ii = p.name('2') + 'm7', V = p.name('5') + '7', I = p.name('1') + 'maj7'
  heading(p, .14, ii, 'ii7')
  heading(p, .48, V, 'V7')
  heading(p, .82, I, 'Imaj7')
  const a = stack(p, .14, 0, [['2-', .765], ['1', .43, 'tone'], ['4', .235, 'tone']])
  const b = stack(p, .48, 1.8, [['5-', .675], ['7-', .49, 'change'], ['4', .235, 'tone']])
  const c = stack(p, .82, 3.6, [['1-', .795, 'home'], ['7-', .49, 'tone'], ['3', .295, 'change']])
  for (const [i, chord] of [a, b, c].entries()) {
    guide(p, chord[1], i === 1 ? '3rd' : '7th')
    guide(p, chord[2], i === 1 ? '7th' : '3rd')
  }
  trace(p, [a[1], b[1], c[1]])
  trace(p, [a[2], b[2], c[2]])
  return p.finish(
    'Which guide tone moves first, the higher one or the lower one?',
    'The lower one. ' + p.name('1') + ' drops to ' + p.name('7') + ' as ' + ii + ' gives way to ' + V + '.',
    ['Keep ' + p.name('7') + ' still for ' + I + ' and let ' + p.name('4') + ' fall to ' + p.name('3') + '.',
     'At each change the seventh slips down a fret to become the next third.',
     'The other guide stays put.']
  )
}
