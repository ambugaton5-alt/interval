import assert from 'node:assert/strict'
import { sources, terms } from './sources.mjs'
import { harmony } from './harmony.js'

const source = id => sources.find(s => s.id === (id.includes(':') ? id : 'pr:' + id))
function scan(s) {
  const rows = []
  harmony(s, (id, section, first, last, listen, rank) =>
    rows.push({id, section, start:first + 1, end:last + 1, listen, rank}))
  return rows
}

// One real location for each supported term. Disturb the named bar in a
// private copy first, including changing the bass under unchanged harmony.
let caught = 0
function example(term, id, start, end, damage, clue) {
  const s = source(id)
  const bad = structuredClone(s)
  const bars = bad.sections[0].bars
  if (typeof damage === 'function') damage(bars)
  else bars[damage - 1] = source('onechord').sections[0].bars[0]
  function check(test) {
    const match = scan(test).find(r => r.id === term && r.section === 0 && r.start === start && r.end === end)
    assert.ok(match, term + ' in ' + id)
    if (clue) assert.match(match.listen, clue)
  }
  assert.throws(() => check(bad), assert.AssertionError, term + ' accepted a damaged example')
  caught++
  check(s)
}

example('chord-progression','axis',1,4, b => { b.fill(b[0]) })
example('roman-numerals','axis',1,4,2,/I–V–vi–IV/)
example('nashville','axis',1,4,2,/1–5–6m–4/)
example('chord-function','cadence',1,4,2)
example('cadence','cadence',3,4,3)
example('perfect-cadence','cadence',3,4,3,/B climbing into C/)
example('plagal-cadence','mixorock',3,4,3)
example('half-cadence','phrygianhalf',2,4,4)
example('deceptive-cadence','deceptive',3,4,4)
example('resolution','iiVI',2,3,2)
example('ii-v-i','iiVI',1,3,2)
example('three-chord-trick','threechord',1,3,3)
example('four-chord-loop','axis',1,4,3)
example('doo-wop','doowop',1,4,2)
example('twelve-bar-blues','blues12',1,12,6)
example('turnaround','blues12',12,12,12)
example('vamp','dorianvamp',1,2,b => { b.push(source('axis').sections[0].bars[1]) })
example('secondary-dominant','sambaturn',2,3,3,/C♯.*A7.*Dm7/)
example('tonicisation','sambaturn',2,4,2)
example('borrowed-chord','minoriv',1,3,b => { b[1] = b[0] },/A fall to A♭ in the borrowed Fm and settle on G in C/)
example('tritone-substitution','tritonesub',2,3,2,/D♭ to C/)
example('backdoor','backdoor',1,3,1)
example('voice-leading','minoriv',1,2,2)
example('common-tone','doowop',1,2,b => { b[1] = source('axis').sections[0].bars[0] })
example('guide-tones','iiVI',1,3,b => { b[1] = source('axis').sections[0].bars[1] },/C down to B.*F down to E/)
example('pedal-point','pedal',1,3,b => { b[1][0].bass = null })
example('ostinato','v2:college-jangle',1,6,5)
example('passing-chord','dimpassing',1,3,2)
example('line-cliche','linecliche',1,4,3,/A–G♯–G–F♯/)
example('andalusian','andalusian',1,4,4)
example('lament-bass','mindesc',1,4,b => { b[1][0].bass = null },/A–G–F–E/)
example('ground','passamezzo',1,8,7)
example('pachelbel','pachelbel',1,8,4)
example('circle-progression','circle',1,8,3)
example('rhythm-changes','rhythm',1,8,1)
example('gospel','gospelwalk',3,5,4)

// A suggestive ID and an actual dominant seventh are not enough when the
// target chord is missing. Likewise a power chord cannot prove a major V.
function absent(id, term) {
  const check = rows => assert.ok(!rows.some(r => r.id === term))
  assert.throws(() => check([{id:term}]), assert.AssertionError)
  caught++
  check(scan(source(id)))
}
absent('secdom','secondary-dominant')
absent('v2:whalecore-stoner','andalusian')
absent('tritonesub','backdoor')
absent('v2:regional-desert-blues','drone')

// A printed slash bass cannot demonstrate a pedal if the bass sits out.
const playing = sources.find(s => s.kind==='song' && scan(s).some(r=>r.id==='pedal-point'))
const muted = structuredClone(playing)
muted.raw.parts.bass.on = false
const pedal = song=>assert.ok(scan(song).some(r=>r.id==='pedal-point'))
assert.throws(()=>pedal(muted),assert.AssertionError)
caught++
pedal(playing)

const seen = new Set()
for (const s of sources) for (const r of scan(s)) seen.add(r.id)
const ids = Object.keys(terms).filter(id => terms[id].c === 'harmony')
const coverage = set => assert.deepEqual([...set].sort(), ids.filter(id => id !== 'drone').sort())
assert.throws(() => coverage(new Set([...seen,'drone'])), assert.AssertionError)
caught++
coverage(seen)
console.log('Harmony · ' + seen.size + '/' + ids.length + ' ideas located · ' + caught + ' planted errors caught')
