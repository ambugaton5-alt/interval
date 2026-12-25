import assert from 'node:assert/strict'
import {rhythm} from './rhythm.js'
import {sources,terms} from './sources.mjs'

// Each check first runs on a damaged copy of the very same named bar.
let rejected=0
const proved=new Set()
function check(id,si,bi,ideas,damage,detail=/.+/) {
  const source=sources.find(s=>s.id===id)
  const bad=structuredClone(source)
  damage(bad,bad.sections[si].raw,bad.raw.patterns?.[bad.sections[si].raw.beat])
  for (const term of ideas.split(' ')) {
    function test(s) {
      const evidence=[]
      rhythm(s,(idea,i,j,end,line)=>{
        if (term===idea && i===si && j===bi && detail.test(line)) evidence.push(line)
      })
      assert.ok(evidence.length,term+' missing')
    }
    assert.throws(()=>test(bad),new RegExp(term+' missing'))
    rejected++
    test(source)
    proved.add(term)
  }
}
const four='v2:four-chords-g', heavy='v2:heavy-riff-pocket', punk='v2:hardcore-punk'
const lose=(lane,i)=>(s,sec,p)=>{
  const row=p.lanes[lane]
  row.s=row.s.slice(0,i)+'.'+row.s.slice(i+1)
}
const mute=part=>(s,sec)=>{sec.mute={...sec.mute,[part]:true}}
const change=s=>{s.metre='4/4'}
check(four,0,0,'harmonic-rhythm',s=>{s.sections[0].bars[1]=s.sections[0].bars[0]},/one bar of Em/)
check('pr:blues12',0,0,'harmonic-rhythm',s=>{s.sections[0].bars[3]=s.sections[0].bars[4]},/4 full bars/)
check(four,0,0,'beat bar downbeat four-four time-signature metre',
  s=>{s.sections[0].bars[1]=s.sections[0].bars[0]})
check(four,0,0,'tempo',s=>s.tempo++,/92 beats/)
check(four,1,6,'harmonic-rhythm',s=>s.sections[1].bars[7].pop(),/two beats apiece/)
check('pr:sevenrock',0,0,'odd-metre',change)
check('pr:jazzwaltzlib',0,0,'three-four',change)
check('pr:blues12',0,3,'shuffle swing',s=>{s.raw.style='rock'})
check('v2:blues-slow-128',0,0,'compound-metre',change)
check('v2:blues-slow-128',0,0,'polyrhythm',lose('S',3))
check('v2:blues-slow-128',0,0,'polyrhythm',mute('gtr'))
check(four,1,0,'straight-eighths subdivision accent',lose('H',2))
check(four,2,0,'backbeat groove',lose('S',12))
check(four,6,0,'fill',lose('S',14))
check(four,6,0,'fill',(s,sec)=>{sec.fill=true})
check(four,8,0,'half-time',lose('S',8))
check(punk,0,0,'d-beat syncopation',lose('K',6))
check(punk,3,0,'skank-beat',lose('S',10))
check(punk,9,8,'double-kick',lose('K',8*16+1))
check(punk,9,0,'breakdown',mute('gtr'))
check(heavy,2,1,'polymetre',lose('K',16+7*13))
check(heavy,2,1,'polymetre',lose('R',16+4*7))
check(heavy,4,1,'tresillo',mute('gtr'))
check('v2:green-line',3,1,'tresillo',mute('bass'))
check('v2:county-line',1,0,'offbeat',mute('gtr'))
check('v2:synthwave-outrun',3,0,'sixteenth-note',lose('H',13))
check('v2:nwobhm-gallop',2,0,'dotted-note eighth-note quarter-note rest',mute('gtr'))
check('v2:nwobhm-gallop',2,2,'half-note',(s,sec,p)=>{p.duet[2][1][1]--})
check(heavy,3,0,'half-note',(s,sec,p)=>{p.score[0].b=p.score[0].b.replace('-','.')})
check(heavy,3,0,'half-note',(s,sec,p)=>{p.score[0].root++})
check('v2:nwobhm-gallop',2,2,'half-note',(s,sec,p)=>{p.duet[2][0]++})
check(four,3,2,'backbeat',(s,sec,p)=>{p.lanes.S.len=128})
check(four,3,2,'backbeat',mute('drums'))

const found=new Set()
for (const s of sources) rhythm(s,term=>{
  assert.equal(terms[term].c,'rhythm')
  found.add(term)
})
assert.deepEqual(found,proved)
console.log(`Rhythm OK · ${found.size} ideas · ${rejected} planted mistakes rejected`)
