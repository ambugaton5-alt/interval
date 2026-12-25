import assert from 'node:assert/strict'
import { keys } from './plate.js'
import { modulation, mediants, upper } from './remote.js'

// Count fifths instead of calculating the accidental from a scale degree.
// A♯ major in the F♯ example really needs C♯♯, even though D sounds the same.
const fifth = name => 'FCGDAEB'.indexOf(name[0]) - 1 +
  [...name.slice(1)].reduce((n, c) => n + ({ '♯': 7, '♭': -7 }[c]), 0)
const root = key => (7 * fifth(key) + 84) % 12
const byFifths = [0, null, 2, null, 4, -1, 6, 1, 8, 3, -2, 5]
const ascending = (a, b) => a.midi - b.midi
const heights = notes => notes.map(n => n.midi)
const active = (p, t) => p.pieces.filter(q => q.t <= t && t < q.t + q.d).sort(ascending)
const same = (actual, expected) => assert.deepEqual(actual, expected)
const close = (a, b) => assert(Math.abs(a - b) < 1e-7)
function connection(p, a, b) {
  assert(p.lines.some(l => l.x1 === a.x && l.y1 === a.y && l.x2 === b.x && l.y2 === b.y))
}
function check(p, events, checkIdea) {
  same([...new Set(p.pieces.map(q => q.t))].sort((a,b) => a - b), events)
  const chords = events.map(t => active(p, t))
  for (const [i,q] of p.pieces.entries()) {
    same(q.id, i)
    const jump = byFifths[(q.midi - root(p.key)) % 12]
    assert(jump !== null && /^[A-G](♯{1,2}|♭{1,2})?$/.test(q.name))
    same(fifth(q.name), fifth(p.key) + jump)
    for (const r of p.pieces.slice(i + 1)) {
      assert(Math.abs(q.x - r.x) >= .078 || Math.abs(q.y - r.y) >= .165)
    }
  }
  for (const { x, y } of [...p.pieces, ...p.labels]) {
    assert(x >= .04 && x <= .96 && y >= .075 && y <= .92)
  }
  const answer = checkIdea(p, chords)
  same(answer.id, p.answerId)
  assert(p.answer.startsWith(answer.name + '.'))
}

function changeKey(p, chords) {
  const bass = chords[0][0].midi
  same(bass % 12, root(p.key))
  // Relative semitones. Count the three-note dominant shell in the first
  // cadence and all four notes of the sonorities in the new key.
  const old = [0, 7, 16], next = [7, 11, 14, 19], V = [2, 9, 12, 18]
  same(chords.map(c => heights(c).map(m => m - bass)),
    [old, [7, 11, 17], old, [9, 12, 16], V, next, V, next])
  const x = chords.map(c => c[0].x)
  const majors = [0, 7].map(k => [0,2,4,5,7,9,11].map(n => (n + k) % 12))
  const belongs = (scale, n) => scale.includes((n.midi - bass) % 12)
  for (const [i,c] of chords.entries()) {
    assert(c.every(n => n.x === x[i]))
    assert(!i || x[i] > x[i - 1])
    same([...c].sort((a,b) => b.y - a.y), c)
    if (i <= 3) assert(c.every(n => belongs(majors[0], n)))
    if (i >= 3) assert(c.every(n => belongs(majors[1], n)))
    const suffix = ['', '7', '', 'm', '7', '', '7', ''][i]
    same(p.labels.find(l => l.x === x[i])?.text, c[0].name + suffix)
  }
  // The inner ends of the brackets line up with the one shared chord.
  for (const i of [0, 3, 7]) assert(p.lines.some(l => l.x1 === x[i] && l.x2 === x[i]))
  for (const i of [0, 7]) {
    const mid = (x[i] + x[3]) / 2
    assert(p.labels.some(l => l.x === mid && l.text === chords[i][0].name + ' major'))
  }
  for (const i of [1, 4, 6]) {
    const a = chords[i].at(-1), b = chords[i + 1].at(-1)
    connection(p, a, b)
    same(Math.sign(a.y - b.y), b.midi - a.midi)
  }
  const outsiders = chords[4].filter(n => !belongs(majors[0], n))
  same(outsiders.length, 1)
  return outsiders[0]
}

function holdOne(p, [first, second]) {
  same(p.pieces.length, 5)
  same(first[0].midi % 12, root(p.key))
  const triad = (chord, centre) => same(chord.map(q => (q.midi - centre + 12) % 12)
    .sort((a,b) => a - b), [0, 4, 7])
  triad(first, first[0].midi)
  triad(second, first[0].midi + 4)
  same(second.map((n,i) => n.midi - first[i].midi), [-1, 0, 1])
  const shared = first.filter(q => second.includes(q))
  same(shared.length, 1)
  const held = shared[0]
  same(first[1], held)
  same(held.d, 4.45)
  // The picture encodes the same distance for each semitone. One vertex
  // is common to both triangles, with an actual tie on the guitar.
  for (const n of p.pieces) close(n.y - held.y, (held.midi - n.midi) * .08)
  for (const [low, mid, high] of [first, second]) {
    connection(p, low, high)
    connection(p, high, mid)
    connection(p, mid, low)
  }
  same(p.play.filter(q => q.midi === held.midi).map(q => [q.t, q.d]), [[0, 4.45]])
  return held
}

function join(p, [triad, shell, both]) {
  const bass = shell[0].midi
  same(bass % 12, root(p.key))
  same(heights(shell).map(m => m - bass), [0, 4, 10])
  same(heights(triad).map(m => m - bass), [14, 18, 21])
  same(heights(both), heights([...shell, ...triad]))
  same(p.neck.filter(n => both.some(q => q.id === n.id)).map(n => n.string), [6,5,4,3,2,1])
  for (const [i,q] of both.entries()) {
    const text = ['1', '3', '♭7', '9', '♯11', '13'][i]
    assert(p.labels.some(l => l.x === q.x && l.text === text && (i < 3 ? l.y > q.y : l.y < q.y)))
    same(q.role, [...shell, ...triad][i].role)
    same(q.d, 2.6)
  }
  const eleventh = both.filter(q => q.midi === bass + 17 + 1)
  same(eleventh.length, 1)
  return eleventh[0]
}

let tests = 0, caught = 0, pitches = 0
function prove(p, events, criterion, faults) {
  const verify = q => check(q, events, criterion)
  verify(p)
  tests++
  pitches += p.pieces.length
  for (const plant of [q => q.answerId++, q => q.pieces[0].midi += 12,
    q => q.pieces[1].x = 1, q => q.pieces[q.answerId].name += '♭', ...faults]) {
    const bad = structuredClone(p)
    plant(bad)
    assert.throws(() => verify(bad), assert.AssertionError)
    caught++
  }
}
for (const key of keys) {
  prove(modulation(key), [0,1.1,2.1,3.2,4.2,5.2,6.5,7.5], changeKey, [
    p => p.pieces[9].midi++,
    p => p.lines.find(l => l.x1 === l.x2 && l.x1 === p.pieces[9].x).x2 -= .02,
    p => p.pieces.at(-1).t += .05
  ])
  prove(mediants(key), [0,2], holdOne, [
    p => p.pieces[p.answerId].d = 2,
    p => p.play.find(n => n.id === p.answerId).d -= .5,
    p => p.lines.pop()
  ])
  prove(upper(key), [0,1.5,3], join, [
    p => p.labels.find(l => l.text === '♯11').text = '11',
    p => p.pieces[p.answerId].d -= .1,
    p => p.neck.at(-1).string++
  ])
}
// Sound alone would accept this respelling, but it loses the major third.
const broken = mediants('F♯')
same(broken.pieces[4].name, 'C♯♯')
broken.pieces[4].name = 'D'
assert.throws(() => check(broken, [0,2], holdOne), assert.AssertionError)
caught++
console.log('Remote harmony · ' + tests + ' scores · ' + pitches + ' pitches · ' + caught + ' planted errors caught')
