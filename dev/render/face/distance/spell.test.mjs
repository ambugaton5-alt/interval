// node distance/spell.test.mjs
import assert from 'node:assert/strict'
import { choices, invert, measure, pc } from './spell.js'

// A keyboard extending either side of middle C. Read the two pitches here
// independently, including accidentals that take a letter across the octave.
const keyboard = [
  'C𝄫','C♭','C D𝄫','C♯ D♭','C𝄪 D E𝄫','D♯ E♭ F𝄫','D𝄪 E F♭','E♯ F G𝄫',
  'E𝄪 F♯ G♭','F𝄪 G A𝄫','G♯ A♭','G𝄪 A B𝄫','A♯ B♭','A𝄪 B','B♯','B𝄪'
]
const midi = new Map()
for (const [i,notes] of keyboard.entries()) for (const note of notes.split(' ')) midi.set(note,58+i)
assert.equal(midi.size,35)

// Published interval numbers are inclusive. Each row gives the half steps
// for diminished, minor, perfect, major and augmented, in that order.
const chart = [
  ['unison',     null,null, 0,null, 1],
  ['second',        0,   1,null, 2, 3],
  ['third',         2,   3,null, 4, 5],
  ['fourth',        4,null, 5,null, 6],
  ['fifth',         6,null, 7,null, 8],
  ['sixth',         7,   8,null, 9,10],
  ['seventh',       9,  10,null,11,12],
  ['octave',       11,null,12,null,13],
  ['ninth',        12,  13,null,14,15],
  ['tenth',        14,  15,null,16,17],
  ['eleventh',     16,null,17,null,18],
  ['twelfth',      18,null,19,null,20],
  ['thirteenth',   19,  20,null,21,22],
  ['fourteenth',   21,  22,null,23,24],
  ['fifteenth',    23,null,24,null,null]
]
const quality = ['', 'diminished','minor','perfect','major','augmented']
const mirror = ['', 'augmented','major','perfect','minor','diminished']
const opposing = [8,7,6,5,4,3,2,1,7,6,5,4,3,2,1]
const stats = {spellings:0,distances:0,valid:0,inverted:0,caught:0}

function count(first,last,steps) {
  const low=midi.get(first), high=midi.get(last)
  const octaves=(low+steps-high)/12
  if (!Number.isInteger(octaves) || octaves<0) return null
  // Count the actual letters on the staff, crossing from B to C at
  // each octave boundary even when the sounding pitch crosses elsewhere.
  const staff='CDEFGAB'.repeat(octaves+1)
  const start=staff.indexOf(first[0]), end=staff.lastIndexOf(last[0])
  const number=end-start+1
  const row=chart[number-1], q=row?.indexOf(steps)
  if (!q || q<0) return null
  return {first,last,number,steps,quality:quality[q],name:quality[q]+' '+row[0]}
}

function upsideDown(interval) {
  const {first,last,number,steps}=interval
  const reversed=number===8 && steps===13 ? 8 : opposing[number-1]
  const q=mirror.indexOf(interval.quality)
  const halfSteps=chart[reversed-1][q]
  const answer=count(last,first,halfSteps)
  assert.equal(answer.number,reversed)
  assert.equal(answer.quality,quality[q])
  return answer
}

function preferred(options,want) {
  assert.ok(want.length>0,'each fret needs a spelling')
  assert.deepEqual(options.slice().sort((a,b)=>a.number-b.number),want)
  if (want.some(i=>['major','minor','perfect'].includes(i.quality)))
    assert.match(options[0].quality,/^(major|minor|perfect)$/)
}

for (const [first,low] of midi) {
  assert.equal(pc(first),low%12)
  for (let steps=0;steps<=24;steps++) {
    const want=[...midi.keys()].map(last=>count(first,last,steps)).filter(Boolean)
      .sort((a,b)=>a.number-b.number)
    preferred(choices(first,steps),want)
    stats.distances++
    for (let n=1;n<=15;n++) {
      const interval=measure(first,n,steps)
      assert.deepEqual(interval,want.find(i=>i.number===n) ?? null)
      stats.spellings++
      if (!interval) continue
      stats.valid++
      const reverse=invert(Object.freeze(interval))
      assert.deepEqual(reverse,upsideDown(interval))
      if (n<=8 && steps<=12) {
        assert.equal(interval.number+reverse.number,9)
        assert.equal(interval.steps+reverse.steps,12)
        assert.deepEqual(invert(reverse),interval)
      }
      stats.inverted++
    }
  }
}

assert.deepEqual(choices('C',8).map(i=>[i.last,i.name]),[
  ['A♭','minor sixth'],['G♯','augmented fifth']
])
assert.equal(choices('B',6)[0].last,'F')
assert.equal(measure('F♯',5,8).last,'C𝄪')
assert.equal(measure('D♭',5,6).last,'A𝄫')
assert.equal(measure('B♯',3,4).last,'D𝄪')
assert.equal(measure('B𝄪',3,4),null)
assert.equal(measure('C𝄫',6,8),null)
for (const first of [null,undefined,4,'','H','c','F#','Gb','G♯♯','G𝄪♯',' A']) {
  assert.equal(pc(first),null)
  assert.equal(measure(first,1,0),null)
  assert.deepEqual(choices(first,0),[])
}
for (const n of [0,16,1.25,NaN,Infinity,null,'3']) assert.equal(measure('C',n,4),null)
for (const steps of [-1,25,4.5,NaN,Infinity,null,'4']) {
  assert.equal(measure('C',3,steps),null)
  assert.deepEqual(choices('C',steps),[])
}
for (const invalid of [null,{}, {...measure('C',5,8),last:'A♭'}]) assert.equal(invert(invalid),null)

// Plant mistakes that preserve either the sounding pitch or the written
// interval. Each must independently fail the same check as a real result.
function plant(check) {
  assert.throws(check,assert.AssertionError)
  stats.caught++
}
const fifth=measure('C',5,8), sixth=measure('C',6,8), want=[fifth,sixth]
for (const fault of [
  {last:'A♭'},{steps:7},{first:'B♯'},{number:6},{quality:'major'},{name:'minor sixth'}
]) plant(()=>assert.deepEqual({...fifth,...fault},count('C','G♯',8)))
plant(()=>preferred([sixth],want))
plant(()=>preferred([fifth,sixth],want))
plant(()=>assert.deepEqual(measure('A♭',3,4),upsideDown(fifth)))
plant(()=>assert.deepEqual(measure('E',5,8),upsideDown(measure('C',10,16))))
plant(()=>assert.deepEqual({...measure('B♯',3,4),last:'E'},count('B♯','D𝄪',4)))
console.log(stats)
