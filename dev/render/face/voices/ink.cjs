'use strict'
// PLAYWRIGHT=<playwright> PORT=41760 node voices/ink.cjs
const assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT||process.env.PW||'playwright')

async function inspect() {
  const {signsOf,sizes}=await import('./signs.js')
  const {CHANGES}=await import('./voices/words.js')
  let pictures=0,changes=0,caught=0,words=0
  const require=(ok,what)=>{if(!ok)throw Error(stage.scene.title+' '+what)}
  const check=({marks,svg,loose},asking)=>{
    const {ex,M:{idea:g}}=stage, path=ex.path(), R=ex.R
    require(!svg,'SVG still carries static ink')
    require(new Set(marks.map(m=>m.id)).size===marks.length,'duplicate pen')
    const find=id=>marks.find(m=>m.id===id)
    const near=(a,b)=>Math.abs(a-b)<.01
    require(marks.filter(m=>m.id.startsWith('fret')).length>=6,'missing fret lines')
    require(loose.length===3*(asking?1:path.length),'wrong number of pieces')
    require(!!find('question')===asking,'question')
    for (const [c,chord] of path.entries()) {
      const name=find('chord'+c)
      require(name?.text===chord.c.name && near(name.p[0],g.back(R.x(c))),'chord '+c)
      for (let i=0;i<3;i++) {
        require(find('string'+i)?.text===String(stage.scene.strings.length-chord.s0-i),'string '+i)
        if (asking && c>0) continue
        const j=ex.at.findIndex(q=>q.c===c&&q.i===i)
        require(j>=0 && loose[j].label===chord.t[i].name && near(loose[j].p[1],g.up(R.y(chord.m[i]))),'piece '+c+' '+i)
        const held=find('hold'+c+'.'+i), move=find('move'+c+'.'+i)
        require(held && near(held.at[0][1],loose[j].p[1]) && near(held.at[1][1],loose[j].p[1]),'string height')
        if (asking) {require(held.dash&&!move,'answer visible early');continue}
        if (c===path.length-1) continue
        const next=path[c+1].m[i]
        require(!!move===(next!==chord.m[i]),'wrong change')
        if (move) {
          require(move.smooth&&move.arrow&&move.tone==='colour','missing arrow')
          require(near(move.at[0][1],loose[j].p[1]) && near(move.at.at(-1)[1],g.up(R.y(next))),'wrong destination')
          require(move.ends[0][1]===j && move.ends[1][1]===j+3,'light follows another string')
        }
      }
    }
  }
  const pen=document.createElement('canvas').getContext('2d')
  function fit(b,printed) {
    const g=stage.M.idea, pic=g.pic, boxes=[]
    for (const p of printed.flatMap(m=>m.prims).filter(p=>p.k==='type')) {
      const [x,y]=p.p.map((v,i)=>(v-b.view[i])*b.ppm/devicePixelRatio)
      const size=p.size*g.k, h=.4*size
      pen.font=p.weight+' '+size+'px '+(p.face||'FaceSans')+',FaceAcc'
      const w=pen.measureText(p.text).width/2
      require(x-w>=pic.x-1 && x+w<=pic.x+pic.w+1 && y-h>=pic.y-1 && y+h<=pic.y+pic.h+1,'outside the paper '+p.text)
      for (const q of boxes) require(Math.abs(x-q.x)>=w+q.w || Math.abs(y-q.y)>=h+q.h,'overlap '+p.text+' / '+q.name)
      for (const q of stage.ex.at) require(Math.hypot(Math.max(0,Math.abs(x-q.x)-w),Math.max(0,Math.abs(y-q.y)-h))>=4*g.k,'type covers clay '+p.text)
      boxes.push({x,y,h,w,name:p.text})
    }
  }
  function turn(o,asking=false) {
    stage.showIdea('moves',{...o,seen:!asking})
    const b=stage.board.cur, marks=b.scene.drawn, svg=!!document.querySelector('#pic path,#pic text,#pic circle')
    const sample={marks,loose:b.scene.loose,svg}
    check(sample,asking)
    const printed=signsOf(b,sizes(b.ppm)).filter(m=>m.key.startsWith('d'))
    fit(b,printed)
    for (const m of marks) if (m.t==='text'||m.arrow) {
      const prim=printed.find(p=>p.item===m)?.prims
      if (m.arrow) {
        require(prim?.some(p=>p.k==='poly'),'arrow was lost '+m.id)
        changes++
      } else {
        require(prim?.some(p=>p.k==='type'&&p.text===m.text),'word was lost '+m.id)
        words++
      }
    }
    function plant(fn) {
      const bad=structuredClone(sample)
      fn(bad)
      try {check(bad,asking)} catch {caught++;return}
      throw Error('missed fault '+fn)
    }
    plant(b=>b.svg=true)
    plant(b=>b.marks.find(m=>m.id==='chord0').text='?')
    if (asking) plant(b=>b.marks.find(m=>m.id==='hold0.0').dash=null)
    else if (marks.some(m=>m.arrow)) {
      plant(b=>b.marks.find(m=>m.arrow).tone='ink')
      plant(b=>b.marks.find(m=>m.arrow).at.at(-1)[1]+=1)
    }
    pictures++
  }
  await document.fonts.ready
  turn({to:'vi'},true)
  const press=(x,y)=>document.querySelector('#pic').dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,bubbles:true,pointerId:1}))
  const middle=stage.ex.at.find(q=>q.i===1)
  press(middle.x,middle.y)
  require(stage.ex.at.length===4,'one shared note should be visible')
  fit(stage.board.cur,signsOf(stage.board.cur,sizes(stage.M.idea.k)).filter(m=>m.key.startsWith('d')))
  document.querySelector('[data-k=iShowme]').click()
  const string=stage.board.cur.scene.drawn.find(m=>m.id==='string1')
  press(...string.p.map((v,i)=>(v-stage.board.cur.view[i])*stage.board.cur.ppm/devicePixelRatio))
  require(stage.ex.mine.join()==='1' && stage.ex.at.length===2,'string number did not isolate the line')
  document.querySelector('[data-k=ibend]').click()
  require(stage.ex.at.length===6 && stage.board.cur.scene.drawn.some(m=>m.id.startsWith('grab')),'missing bend handles')
  for (const x of CHANGES) turn(x.o)
  for (const inst of ['guitar','guitar7','guitar8','bass','banjo','ukulele']) for (const hand of ['left','right']) {
    stage.closeIdea()
    stage.change({inst,hand,tuning:null})
    turn({to:'turn',tonic:'Fs'})
    require(stage.state.inst===inst && stage.state.hand===hand,'instrument changed')
  }
  return {pictures,changes,words,caught}
}

;(async()=>{
  const browser=await chromium.launch({args:['--mute-audio']})
  try {
    const page=await browser.newPage({viewport:{width:1720,height:900},reducedMotion:'reduce'}), errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute&day')
    await page.waitForFunction(()=>window.stage?.library&&stage.catalogue,null,{timeout:90000})
    for (const [width,height] of [[1720,900],[3440,1440]]) {
      await page.setViewportSize({width,height})
      for (const night of [false,true]) {
        await page.evaluate(night=>{
          stage.closeIdea()
          stage.change({night,inst:'guitar',tuning:'standard',capo:0,hand:'right'},'back')
        },night)
        console.log(width,night?'night':'day',await page.evaluate(inspect))
        assert.deepEqual(errors,[])
      }
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
