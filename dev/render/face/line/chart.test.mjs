// node dev/render/face/line/chart.test.mjs
// PLANT=height moves F♯ up onto G. A miss has to be visible.
import assert from 'node:assert/strict'
import { chart } from './chart.js'
import { layout } from '../board.js'
import { signsOf, sizes } from '../signs.js'

const pitches = ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B']
const chord = (name, a, z, pcs, number) => ({
  c:{name, pc:pcs[0], tones:pcs.map(pc=>({pc,name:pitches[pc]}))},
  a,z,name,number,p:{s:3,f:0,midi:55},hit:pcs.includes(7),changed:false
})
const hold = [chord('Em',6,10,[4,7,11],'♭3'), chord('C',10,14,[0,4,7],'5'),
  chord('G',14,16,[7,11,2],'1'), chord('D',16,18,[2,6,9],'4')]
const move = [...hold.slice(0,3), {...hold[3],p:{s:2,f:4,midi:54},number:'3',hit:true,changed:true}]
const sample = JSON.stringify([hold, move])
let count=0
for (const [w,h,k] of [[2692,743,6.94],[1264,536,3.26],[950,455,2.45]]) {
  const pic={x:27,y:64,w,h}, g={k,pic,back:x=>(x-68)/k,up:y=>(y-h-137)/k}
  const screenX=x=>x*k+68, screenY=y=>y*k+h+137
  for (const cols of [hold, move]) for (const variant of ['line','steps']) for (const ink of ['all','faint','home']) {
    const {drawn,loose,spot,beatAt,indexAt}=chart(g,{cols,at:3,variant,ink,tonic:7,win:{a:8,z:13},now:16.5})
    const item=id=>drawn.find(q=>q.id===id)
    const guide=item('guide').at
    assert.equal(new Set(drawn.map(d=>d.id)).size,drawn.length)
    assert.equal(loose.length,1)
    assert.equal(loose[0].midi,cols.at(-1).p.midi)
    assert.equal(loose[0].role,cols===hold?'home':'colour')
    assert.deepEqual(spot.look,[{loose:3}])
    assert.equal(beatAt(-1),6)
    assert.equal(Math.floor(beatAt(9999)),17)
    assert.equal(indexAt(-1),0)
    assert.equal(indexAt(9999),3)
    const seen=new Set()
    for(let x=pic.x;x<pic.x+w;x++){
      const beat=beatAt(x)
      seen.add(Math.floor(beat))
      assert.equal(indexAt(x),cols.findIndex(c=>beat>=c.a&&beat<c.z))
    }
    assert.equal(seen.size,12)
    assert.ok(Math.abs(beatAt(screenX(item('now').p[0]))-16.5)<1e-6)
    for (const [j,beat] of [[0,8],[3,13]]) assert.ok(Math.abs(beatAt(screenX(item('loop').at[j][0]))-beat)<1e-6)
    const y0=item('landing0').p[1]
    const dy=ink==='home'?null:(item('tone0.4').p[1]-y0)/3
    if(ink!=='home') assert.ok(dy>0)
    for(const [i,col] of cols.entries()){
      const point=item('landing'+i).p
      assert.ok(guide.some(([x,y])=>x===point[0]&&y===point[1]),'guide misses its landing')
      assert.equal(item('number'+i).text,col.number)
      assert.equal(item('chord'+i).text,col.name)
      assert.equal(indexAt(screenX(point[0])),i)
      for(const {pc} of col.c.tones){
        const dot=item('tone'+i+'.'+pc)
        if(ink==='home'&&pc!==7){ assert.equal(dot,undefined);continue }
        if(process.env.PLANT==='height'&&pc===6&&cols===hold) dot.p[1]=y0
        const midi=[47,48,49,50,51,52,53,54,55,56,57,58,59,60,61].find(m=>m%12===pc&&Math.abs(m-col.p.midi)<=6)
        if(dy)assert.ok(Math.abs(dot.p[1]-(y0+(55-midi)*dy))<1e-6, col.name+' '+pitches[pc]+' wrong height')
        assert.equal(dot.tone,pc===7?'home':pc===col.c.pc?'root':'ink')
        assert.equal(dot.a<.5,ink==='faint'&&pc!==7)
      }
    }
    assert.equal(item('landing3').p[1]===y0,cols===hold)
    assert.equal(item('landing3').kind==='octave',cols===hold)
    assert.equal(drawn.some(d=>d.tone==='colour'),cols===move)
    for(const d of drawn) for(const [x,y] of d.at??[d.p]){
      assert.ok(screenX(x)>=pic.x-1e-6&&screenX(x)<=pic.x+w+1e-6,d.id)
      assert.ok(screenY(y)>=pic.y&&screenY(y)<=pic.y+h,d.id)
    }
    if(variant==='steps')for(let j=1;j<guide.length;j++) assert.ok(guide[j-1].some((v,i)=>guide[j][i]===v))
    const scene={notes:[],ink:[],loose,drawn,strings:Array(6).fill({width:1}),frets:{spacing:'even',from:0,to:15}}
    const marks=signsOf(layout(scene,{hand:'right'}),sizes(k))
    for(let i=0;i<4;i++)for(const id of ['chord','number'])assert.ok(marks.some(m=>m.key==='d'+id+i&&m.prims.some(s=>s.k==='type')))
    count++
  }
}
assert.equal(JSON.stringify([hold,move]),sample)
// An added slash bass does not turn a miss into a landing. A short last
// chord still gets its own beat even after a long held chord.
const bass=chord('D/G',11,12,[2,6,9],'4')
bass.c.tones.push({pc:7,name:'G',guest:true})
const g={k:5,pic:{x:24,y:20,w:1120,h:470},back:x=>x/5,up:y=>y/5}
const short=chart(g,{cols:[{...hold[0],a:0,z:11},bass],at:1,tonic:7})
assert.ok(!short.drawn.some(d=>d.id==='tone1.7'))
assert.equal(short.indexAt(5*short.loose[0].p[0]),1)
assert.equal(short.beatAt(5*short.loose[0].p[0]),11.5)
console.log(count,'charts: true pitches, printed roles, beat selection, movement, ink and light passed')
