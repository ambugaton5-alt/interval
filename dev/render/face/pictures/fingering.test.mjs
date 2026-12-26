// Reconstruct the pitches from the suggested string and fret numbers.
// Use physical frets, including on a neck with a capo or a short fifth string.
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
import { keys, pictures } from './index.js'
import { far } from './far.js'
import { fingering } from './opening.js'

const { kit, model } = await engines.load('model')
const phrases = {
  borrowed:[1,4,8], secondary:[3,7,11], guides:[1,4], tritone:[1,4,7],
  counterpoint:[0,1,2,3,4], fourths:[0,1,2,3], modulation:[5,8,15,19],
  diminished:[0,1,2,3,4,5,6,7,8], whole:[0,1,2,3,4,5]
}
const plates = keys.flatMap(key=>Object.entries(phrases).map(([id,line])=>{
  const p=(pictures[id]??far[id])(key)
  for (const q of p.neck) p.pieces[q.id].s=6-q.string
  return {id,p,line}
}))
let rigs=0, offered=0, silent=0, rejected=0
for (const inst of kit.INSTRUMENTS) {
  const tunings=model.controls(model.clean({inst})).find(c=>c.id==='tuning').items
  for (const {id:tuning} of tunings) for(let capo=0;capo<=9;capo++) {
    const it=model.instrument(model.clean({inst,tuning,capo}))
    rigs++
    for(const {id,p,line} of plates) for(const part of id==='counterpoint'?['both','high','low']:['both']) {
      const fixed = !!pictures[id] && inst==='guitar' && tuning==='standard' && !capo
      const notes = line.map(i=>p.play.find(q=>q.id===i+(part==='low'?5:0)))
      const matches = (s,q) => {
        const f=q.midi-it.midi[s]
        return (!fixed || it.n-s===q.string) && f>=capo && f>=it.starts[s] && f<=it.frets
      }
      const possible = it.midi.some((_,s)=> (id==='whole'?p.play:notes).every(q=>matches(s,q)))
      const cue = fingering(id,p,it,part,fixed)
      assert.equal(!!cue,possible,[inst,tuning,capo,id,p.key,part,cue].join(' '))
      if(!cue) {silent++;continue}
      offered++
      const [,str,list] = cue.match(/string (\d+)\. Frets ([^.]+)\./)
      const s=it.n-Number(str), frets=list.match(/\d+/g).map(Number)
      function verify(ff) {
        assert.deepEqual(ff.map(f=>it.midi[s]+f),notes.map(n=>n.midi))
        assert(notes.every(q=>matches(s,q)))
      }
      verify(frets)
      if(fixed || offered%113===0) {
        assert.throws(()=>verify(frets.map(f=>f+1)),assert.AssertionError)
        rejected++
      }
      if(id==='borrowed' && fixed && p.key==='G') {
        assert.equal(str,'2')
        assert.deepEqual(frets,[5,4,3])
      }
    }
  }
}
console.log(rigs,'setups,',offered,'playable routes,',silent,'omitted,',rejected,'fret errors caught')
