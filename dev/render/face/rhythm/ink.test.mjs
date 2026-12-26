import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { print } from './ink.js'
import { breadth,signsOf,sizes } from '../signs.js'
import { layout } from './score.js'
import { hand,plays,at } from './hand.js'
import { all } from './all.js'
import { pulseFigures,fromPulse } from './pulse.js'

const text=JSON.parse(readFileSync(new URL('../../../../content-text.json',import.meta.url)))
const lessons=pulseFigures(text).flatMap(b=>b.states.map((_,i)=>fromPulse(b,i)))
let tries=0,crossings=0,faults=0
const near=(a,b)=>assert(Math.abs(a-b)<1e-5)
const poison=(fn)=>{assert.throws(fn,assert.AssertionError);faults++}
for(const doc of [...all.map(e=>e.doc),...lessons]) {
  const M=layout(doc)
  M.strum=M.lanes.find(l=>l.voice==='strum')
  M.click=M.lanes.find(l=>l.voice==='click')
  M.rest=M.lanes.filter(l=>l!==M.strum&&!(M.strum&&l===M.click))
  M.places=(M.strum||M.rest[0]).slots.filter(plays)
  M.cross=M.strum ? hand(M.strum.slots,M.beats,doc.lanes[M.lanes.indexOf(M.strum)].div||2,x=>x) : []
  const r={M,x0:150,x:s=>150+1000*s,w:1000,y:i=>200+i*42,top:110,line:155,mine:460,end:435,rowH:12}
  const g={k:3,u:16,back:v=>v/3,up:v=>v/3}
  const pieces=M.lanes.flatMap(l=>l.slots.filter(plays).map(s=>({x:r.x(s.x),l,s,strum:l===M.strum})))
  const marks=[{round:0,b:0},{round:0,b:1},{round:1,b:.5}]
  const sheet=inked=>print(g,r,pieces,{doc,bare:false,showPulls:true,strokes:[],seconds:.6,start:0,
    amplitude:10,rowCount:6,marks,inked,discussed:-1,period:.6,prompt:'Listen',call:false})
  const page=sheet(0), before=sheet(-1)
  function check(items,n) {
    assert.equal(new Set(items.map(v=>v.id)).size,items.length)
    assert.equal(items.filter(v=>v.id.startsWith('tap')).length,n)
    assert.equal(items.filter(v=>v.id==='prompt').length,n?0:1)
    assert.equal(items.filter(v=>v.id.startsWith('group')).length,M.groups.length)
    assert.equal(items.filter(v=>v.id.startsWith('lane')&&v.id.endsWith('name')).length,M.rest.length)
    for(const c of M.counts.filter(q=>q.beat%1===0)) {
      const word=items.find(v=>v.id==='count'+c.beat)
      assert(word)
      assert.equal(word.text,c.text)
      near(word.p[0],r.x(c.x)/3)
    }
  }
  check(before,0);check(page,2);check(sheet(1),3)
  if(doc===all.find(e=>e.id==='old-faithful').doc) {
    const prompt='Play along, on the guitar, with ↓ and ↑ or by tapping here. Your strokes are printed in this space'
    for(const [k,u,w] of [[4.3,16,930],[9.7,21.024,2380]]) {
      const geo={k,u,back:v=>v/k,up:v=>v/k}
      const drawn=print(geo,{...r,w,x:s=>r.x0+w*s},pieces,{doc,strokes:[],amplitude:10,rowCount:6,marks:[],prompt})
      const labels=drawn.filter(q=>q.t==='text')
      function proof(items) {
        const b={scene:{drawn:items,ink:[],warp:false,strings:[]},all:[],arcs:[],printed:[]}
        const words=signsOf(b,sizes(k)).flatMap(m=>m.prims.filter(p=>p.k==='type'))
        assert.deepEqual(words.map(p=>p.text),items.map(i=>i.text))
        const parts=words.filter((p,i)=>items[i].id.startsWith('prompt'))
        assert.equal(parts.map(p=>p.text).join(' '),prompt)
        let left=r.x0/k
        for(const p of parts) {
          // The press keeps .85 mm of air on both sides and a quarter em of spare width.
          const width=breadth(p.text,p.size),px=Math.max(7,Math.min(22,66/p.size))
          assert(Math.ceil((width+.25*p.size+1.7)*px)<=2048,'prompt wider than the atlas')
          near(p.p[0]-width/2,left)
          near(p.p[1],(r.mine+3*r.rowH)/k)
          assert(p.p[0]+width/2<=(r.x0+w)/k)
          left+=width+breadth(' ',p.size)
        }
      }
      proof(labels)
      poison(()=>proof(labels.filter(q=>q.id!=='prompt')))
      poison(()=>proof([...labels.filter(q=>!q.id.startsWith('prompt')),{...labels.find(q=>q.id==='prompt'),text:prompt}]))
    }
  }
  poison(()=>check([...before,page.find(v=>v.id==='tap0')],0))
  poison(()=>check(page.filter(v=>v.id!=='tap1'),2))
  poison(()=>check(page.filter(v=>!v.id.startsWith('count')),2))
  for(const c of M.cross) {
    const curve=page.find(v=>v.id==='swing'+c.x)
    assert(curve?.smooth)
    const verify=([a,b,d,z])=>{
      near(a[0]*3,r.x(c.x/M.beats))
      near(a[1]*3,r.line)
      near((a[1]+3*b[1]+3*d[1]+z[1])*3/8,r.line-30*at(M.cross,M.beats,c.x+c.gap/2))
    }
    verify(curve.at)
    poison(()=>verify(curve.at.map(([x,y])=>[x,y+1])))
    crossings++
  }
  tries++
}
console.log({tries,crossings,faults})
