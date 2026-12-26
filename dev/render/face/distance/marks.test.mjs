import assert from 'node:assert/strict'
import { choices } from './spell.js'
import { marks } from './marks.js'

// The interval engine supplies the inputs. Check each mark on a separate
// chromatic keyboard by trying all five spellings of the next staff letter.
const whites = 'C D EF G A B'
const signs = ['𝄫','♭','','♯','𝄪']
const staff = whites.replaceAll(' ','')
const major = [0]
for (const gap of '22122212212221') major.push(major.at(-1)+Number(gap))
const pitch = name => whites.indexOf(name[0])+signs.indexOf(name.slice(1))-2

function check(q,row) {
  const { first,last,number,steps } = q
  assert.equal(row.length,number)
  assert.deepEqual(row.at(-1),{pos:steps,letter:last})
  if (number>1) assert.deepEqual(row[0],{pos:0,letter:first})
  let octave=0
  for (const [i,{letter,pos}] of row.entries()) {
    const expected=staff[(staff.indexOf(first[0])+i)%7]
    if (i && expected==='C') octave++
    assert.equal(letter[0],expected)
    assert.ok(signs.includes(letter.slice(1)))
    assert.equal(pitch(letter)+12*octave-pitch(first),pos,'label and fret disagree')
    if (i && steps) assert.ok(pos>row[i-1].pos,'overlapping marks')
    if (i===0 || i===number-1) continue
    const positions=signs.map(s=>pitch(expected+s)+12*octave-pitch(first))
      .filter(t=>t>=i && steps-t>=number-1-i)
    // The nearest legal major-scale position must actually be used.
    const error=t=>Math.abs(t-major[i])
    assert.equal(error(pos),Math.min(...positions.map(error)))
  }
}

let intervals=0, ticks=0, caught=0
function plant(q,row,i,bad) {
  assert.throws(()=>check(q,row.with(i,bad)),assert.AssertionError)
  caught++
}
for (const n of staff) for (const s of signs) for (let steps=0;steps<=24;steps++) {
  for (const q of choices(n+s,steps)) {
    const row=marks(Object.freeze(q))
    check(q,row)
    intervals++
    ticks+=row.length
    const i=Math.floor(row.length/2), {letter,pos}=row[i]
    plant(q,row,i,{letter,pos:pos+1})
    plant(q,row,i,{letter:letter.length===1?letter+'♯':letter[0],pos})
  }
}
assert.equal(intervals,1473)
assert.equal(ticks,11784)
function sample(first,steps,number) {
  const q=choices(first,steps).find(t=>t.number===number)
  return marks(q).map(({pos,letter})=>letter+'@'+pos).join(' ')
}
assert.equal(sample('F♯',8,5),'F♯@0 G♯@2 A♯@4 B@5 C𝄪@8')
assert.equal(sample('C',0,2),'C@0 D𝄫@0')
assert.equal(sample('C',1,1),'C♯@1')
assert.equal(sample('C',2,3),'C@0 D♭@1 E𝄫@2')
assert.equal(sample('B♯',4,3),'B♯@0 C𝄪@2 D𝄪@4')
// A different valid pitch on the right letter is still wrong here.
const fifth=choices('F♯',7).find(q=>q.number===5)
plant(fifth,marks(fifth),1,{letter:'G',pos:1})
console.log(intervals,'intervals,',ticks,'spelled positions,',caught,'faults caught')
