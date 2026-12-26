'use strict'
// PW=<playwright> PORT=41760 node tools/ruler-ink.cjs
// Read the print itself. The transparent SVG rows should carry only the controls.
const { chromium } = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')
const keys = ['C','G','D','A','E','B','Fs','Db','Ab','Eb','Bb','F']
const stats = { views:0, words:0, faults:0 }
function check({id,marks,loose,rows,svg,want,off,over}) {
  assert.equal(svg,0)
  assert.equal(new Set(marks.map(m=>m.id)).size,marks.length)
  assert(marks.length && marks.every(m=>m.id))
  assert.equal(off.length,0,JSON.stringify(off))
  assert.equal(over.length,0,JSON.stringify(over))
  const text = marks.filter(m=>m.t==='text')
  if (id==='ruler') {
    assert.equal(rows,7)
    assert.equal(loose.length,8)
    assert.equal(text.length,7+6*8)
    assert.equal(marks.filter(m=>m.arrow).length,want.arrow)
    for (const [i,t] of want.degrees.entries()) {
      const q = text.find(m=>m.id==='degree'+i)
      assert.equal(q?.text,t?.name)
      if (t) assert(Math.abs(q.p[0]-t.x)<.001)
    }
  } else {
    assert.equal(text.filter(m=>/^open/.test(m.id)).length,6)
    assert.equal(text.some(m=>m.text==='?'),want.ask)
    assert.deepEqual(loose,want.notes)
    assert.equal(marks.filter(m=>/^jump/.test(m.id)).length,loose.length-1)
  }
}
async function measure([id,tonic,scale,seen,tuning]) {
  const {makeKey,FAMILIES}=await import('./kit.js'), {ruler}=await import('./bench.js')
  stage.showIdea(id,{tonic,scale,shape:scale,seen})
  if (tuning) stage.change({tuning},'back')
  const g=stage.M.idea,b=stage.board.cur,marks=b.scene.drawn, p=g.pic, want={}
  if (id==='ruler') {
    const row=ruler(FAMILIES.find(f=>f.modes.includes(scale)).id)
    const s=b.n-Number(/string (\d+)/.exec(document.querySelector('#idea .note').textContent)[1])
    const f=b.scene.notes.find(n=>n.s===s && n.role==='home').f
    want.arrow=row.some(r=>r.id==='major')?1:0
    want.degrees=row.flatMap(r=>[...r.steps,12].map((step,j)=>r.id===scale ? null :
      {name:j===7?'8':makeKey(tonic,r.id).degrees[j].label,x:g.mm(f+step)}))
  } else {
    const octave=scale==='octaves'
    want.ask=!seen && tuning==='standard'
    want.notes=want.ask ? octave?[3,5]:[3,3,3,3] : tuning==='standard' ? octave?[3,5,8]:[3,3,3,3,4,4] : octave?[3,5,7]:[3,3,3,3,3,3]
  }
  const {sizes,signsOf}=await import('./signs.js')
  const ctx=document.createElement('canvas').getContext('2d')
  const words=signsOf(b,sizes(g.k)).filter(m=>m.kind==='text' && m.key.startsWith('d')).flatMap(m=>m.prims.filter(t=>t.k==='type')).map(t=>{
    const [x,y]=t.p.map((v,i)=>(v-b.view[i])*b.ppm/devicePixelRatio), h=t.size*g.k
    ctx.font=(t.weight||560)+' '+h+'px '+(t.face||'FaceSans')+',FaceAcc'
    const w=ctx.measureText(t.text).width
    return {x,y,w,h,text:t.text}
  })
  const off=words.filter(t=>t.x-t.w/2<p.x-1 || t.x+t.w/2>p.x+p.w+1 || t.y-t.h*.4<p.y-1 || t.y+t.h*.4>p.y+p.h+1)
  const over=words.flatMap((t,i)=>words.slice(i+1).filter(q=>Math.abs(t.x-q.x)<(t.w+q.w)*.5 && Math.abs(t.y-q.y)<(t.h+q.h)*.39).map(q=>[t,q]))
  return {id,marks,want,off,over,words:words.length,rows:document.querySelectorAll('#pic .row[role="button"]').length,
    loose:id==='ruler'?b.scene.loose.map(n=>n.label):b.scene.notes.map(n=>n.f),svg:document.querySelectorAll('#pic path,#pic text,#pic rect:not(.hit)').length}
}
async function run(browser) {
  const errors=[]
  for (const [width,height] of [[1720,900],[3440,1440]]) {
    const p=await browser.newPage({viewport:{width,height}})
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?mute&flat')
    await p.waitForFunction(()=>window.stage?.library,null,{timeout:60000})
    const modes=await p.evaluate(async()=> (await import('./kit.js')).FAMILIES.flatMap(f=>f.modes))
    for (const hand of ['left','right']) for (const night of [false,true]) {
      await p.evaluate(([hand,night])=>stage.change({hand,night},'back'),[hand,night])
      const pages=keys.map((t,i)=>['ruler',t,modes[i%7]])
      for (const mode of modes) pages.push(['ruler','Fs',mode])
      for(const shape of ['fourths','octaves']) for(const tuning of ['standard','allFourths']) for(const seen of [false,true]) pages.push(['seam','C',shape,seen,tuning])
      for(const args of pages) {
        const page=await p.evaluate(measure,args)
        const bad=structuredClone(page)
        if (page.id==='ruler') {
          const q=bad.marks.find(m=>m.id?.startsWith('degree'))
          if (q) q.p[0]+=1
        } else bad.loose.pop()
        assert.throws(()=>check(bad),assert.AssertionError)
        stats.faults++
        check(page)
        assert.equal(page.words,page.marks.filter(m=>m.t==='text').length)
        stats.views++
        stats.words+=page.words
      }
    }
    await p.evaluate(()=>stage.showIdea('ruler',{tonic:'C',scale:'major'}))
    await p.locator('#pic .row.on').press('ArrowDown')
    assert.equal(await p.evaluate(()=>stage.state.scale),'mixolydian')
    await p.locator('#pic [data-i="1"]').press('Enter')
    assert.equal(await p.evaluate(()=>stage.state.scale),'major')
    await p.locator('[data-k="iguess"]').click()
    await p.locator('[data-k="iDarker"]').click()
    assert(await p.evaluate(()=>stage.board.cur.scene.drawn.every(m=>!m.arrow && m.tone!=='colour')))
    await p.locator('[data-k="iShowme"]').click()
    assert.equal(await p.evaluate(()=>stage.state.scale),'mixolydian')
    await p.close()
  }
  assert.deepEqual(errors,[])
  console.log(stats)
}
;(async()=>{
  const browser=await chromium.launch({args:['--mute-audio']})
  try { await run(browser) } finally { await browser.close() }
})().catch(e=>{console.error(e); process.exitCode=1})
