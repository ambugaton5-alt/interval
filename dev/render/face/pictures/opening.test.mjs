// node pictures/opening.test.mjs
// Trace the cue against the notes as heard, lowest to highest at each
// attack. The paper may number the voices in a different order.
import assert from 'node:assert/strict'
import { pictures, keys } from './index.js'
import { far } from './far.js'
import { opening, lesson } from './opening.js'

const voices = {
  cadences:[3,7], secondary:[3,7,11], borrowed:[1,4,8,0,3,6], tritone:[0,3], guides:[1,4,0,3],
  bass:[0,1,2,3], pedal:[0], minors:[7,15], motif:[4], target:[3,9,10], form:[0,1], overtones:[],
  modulation:[5,8,15,19], mediants:[1,0,1], fourths:[0,1,2], diminished:[0,1,2], whole:[0,1],
  upper:[1,0,3], counterpoint:[1,3,0,2], metric:[]
}
let turns=0, faults=0
const words=(_tag,_attr,text)=>text
for (const [id,make] of Object.entries({...pictures,...far})) {
  for (const key of keys) {
    const p=make(key)
    const played=[...p.play].sort((a,b)=>a.t-b.t||a.midi-b.midi)
    const expected=voices[id].map(i=>played[i].name)
    const [lead,...detail]=opening(id,p)
    assert(detail.length>=2)
    function check(line) {
      assert.match(line,/^(Sing|Hum|Follow|Press|Tap|Play|Listen|Climb|Count) /)
      assert.doesNotMatch(line,/undefined|\?|null/)
      const named=line.match(/\b[A-G][♯♭]*(?=m?7?[,. ])/gu)??[]
      assert.deepEqual(named,expected,id+' in '+key)
    }
    check(lead)
    assert.deepEqual(lesson(words,id,p,false).flat(),[lead,...detail])
    assert.deepEqual(lesson(words,id,p,true).flat(),[p.answer,...p.sentences])
    const frozen=opening(id,make(key==='C'?'G':'C'))[0]
    if (expected.length) {
      assert.throws(()=>check(frozen),assert.AssertionError)
      faults++
    }
    turns++
  }
}
console.log(turns,'musical cues and answers,',faults,'wrong keys caught')
