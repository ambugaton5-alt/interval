import assert from 'node:assert/strict'
import { keys } from './plate.js'
import * as harmony from './harmony.js'

let rejected = 0
function prove(source, plant, check) {
  const broken = structuredClone(source)
  plant(broken)
  assert.throws(() => check(broken), assert.AssertionError)
  ++rejected
  check(source)
}

// Independent sounding intervals, including octaves and all doublings. The
// high leading note must arrive at the same pitch in two different cadences.
const V = [-5, 2, 7, 11], I = [0, 4, 7, 12], IV = [5, 9, 12], vi = [-3, 4, 9, 12]
const expected = {
  cadences: [V, I, IV, I, I, V, V, vi],
  secondary: [[-10, -3, 0, 5], [-10, -3, 0, 6], [-5, -1, 2, 7]],
  borrowed: [IV, [5, 8, 12], I],
  tritone: [[-5, -1, 5], [-11, -1, 5], [-12, 0, 4]],
  guides: [[-10, 0, 5], [-5, -1, 5], [-12, -1, 4]]
}

function pitchClass(name) {
  const base = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 }
  return [...name.slice(1)].reduce((n, ch) => n + (ch === '♭' ? -1 : 1), base[name[0]] + 12) % 12
}

function checkLines(figure) {
  const at = (x, y) => figure.pieces.find(note => note.x === x && note.y === y)
  for (const {x1, y1, x2, y2} of figure.lines) {
    if (x1 === x2) continue // panel divider
    const a = at(x1, y1), b = at(x2, y2)
    assert.ok(a && b && b.t >= a.t + a.d)
    assert.equal(Math.sign(y1 - y2), Math.sign(b.midi - a.midi))
  }
}

for (const [name, intervals] of Object.entries(expected)) {
  for (const key of keys) {
    const fig = harmony[name](key)
    prove(fig, f => ++f.pieces[1].midi, f => {
      const tonic = f.pieces[0].midi - intervals[0][0]
      assert.equal(tonic % 12, pitchClass(key))
      const times = [...new Set(f.pieces.map(n => n.t))].sort((a, b) => a - b)
      assert.equal(times.length, intervals.length)
      times.forEach((t, i) => {
        const chord = f.pieces.filter(n => n.t === t).sort((a, b) => b.y - a.y)
        assert.deepEqual(chord.map(n => n.midi - tonic), intervals[i])
        assert.equal(new Set(chord.map(n => n.x)).size, 1)
        for (const n of chord) assert.equal(pitchClass(n.name), n.midi % 12)
      })
    })
    prove(fig, f => ++f.neck[0].fret, f => {
      for (const piece of f.pieces) {
        const place = f.neck.find(n => n.id === piece.id)
        assert.equal([0, 64, 59, 55, 50, 45, 40][place.string] + place.fret, piece.midi)
        assert.deepEqual(f.play.find(n => n.id === piece.id), { ...place, t:piece.t, d:piece.d })
      }
    })
    prove(fig, f => { f.lines.find(line => line.x1 !== line.x2).y2 = 0 }, checkLines)
  }
}

// An enharmonic change can preserve the sounding pitches and still misteach
// the interval. The substitute's 7th has the tonic's letter, not the leading
// note's. Compare the two spellings against the new bass in every key.
for (const key of keys) {
  prove(harmony.tritone(key), f => { f.pieces[4].name = f.pieces[1].name }, f => {
    const [g, third, seventh, sub, subSeventh, subThird] = f.pieces
    assert.equal(g.midi - sub.midi, 6)
    assert.equal(third.midi, subSeventh.midi)
    assert.equal(seventh.midi, subThird.midi)
    assert.equal(subSeventh.name[0], key[0])
  })
}
console.log('Harmony · 5 pictures in 12 keys · ' + rejected + ' planted errors caught')
