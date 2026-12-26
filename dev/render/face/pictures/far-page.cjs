'use strict'
// Set SHOT to a directory to keep a visual record, one view per idea and light.
const assert=require('node:assert/strict')
const {chromium}=require(process.env.PW||'playwright')
// Run the same paper measurements against either set of pictures.
async function inspect({day,first,sample}) {
  const registry=await import('/dev/render/face/pictures/far.js')
  const far=first ? (await import('/dev/render/face/pictures/index.js')).pictures : registry.far
  const entries=first ? (await import('/dev/render/face/idea-pictures.js')).PICTURES : registry.entries
  const {choices,answerId}=first ? await import('/dev/render/face/pictures/first-questions.js') : registry
  const {signsOf,sizes}=await import('/dev/render/face/signs.js')
  const pen=document.createElement('canvas').getContext('2d')
  const result={views:0,smallest:Infinity,rigs:0,faults:0,issues:[]}
  const column=document.querySelector('#idea'),pic=document.querySelector('#pic')
  let current=''
  const require=(ok,msg)=>{if(!ok)throw Error(current+' '+msg)}
  require(day!==stage.state.night,'wrong light')
  await document.fonts.ready
  function read() {
    const sheet = stage.board.cur, scale = sheet.ppm, [x0, y0] = sheet.view
    const place = ([x, y]) => ({ x: (x - x0) * scale, y: (y - y0) * scale })
    const { x, y, w, h } = stage.M.idea.pic
    const marks = signsOf(sheet, sizes(scale)).filter(m => m.item && m.key.startsWith('d'))
    for (const m of marks) for (const p of m.prims) {
      const points = p.pts || p.rings?.flat() || (p.p ? [p.p] : [])
      const r = scale * ((p.r || 0) + (p.w || 0) / 2)
      for (const point of points) {
        const q = place(point)
        require(q.x >= x + r && q.y >= y + r && q.x <= x + w - r && q.y <= y + h - r,
          'ink off the paper ' + m.key)
      }
    }
    const labels = marks.flatMap(m => m.prims.filter(p => p.k === 'type')).map(p => {
      if (p.size * scale < result.smallest) {
        result.smallest = p.size * scale
        result.label = p.text
      }
      pen.font = (p.weight || 600) + ' 500px ' + (p.face || 'FaceSans') + ', FaceAcc'
      const cap = pen.measureText('E'), ink = pen.measureText(p.text), k = p.size * scale / 500
      const middle = /^[A-G0-9]$/.test(p.text) ? ink : cap
      const base = (middle.actualBoundingBoxAscent - middle.actualBoundingBoxDescent) / 2
      const { x, y } = place(p.p), r = (ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight) * k / 2
      return { name: p.text, x, y, l: x - r, r: x + r,
        t: y + (base - ink.actualBoundingBoxAscent) * k, b: y + (base + ink.actualBoundingBoxDescent) * k }
    })
    const bad = (ok,msg)=>{if(!ok && result.issues.length<30)result.issues.push(current+' '+msg)}
    const boxes = labels.map(l=>({...l,word:true}))
    const pieces=sheet.scene.loose||[]
    for(const q of pieces){
      const {x,y}=place(q.p),r=4.8*scale
      boxes.push({name:q.label+' #'+q.f,x,y,l:x-r,r:x+r,t:y-r,b:y+r})
    }
    for(const [i,l] of boxes.entries()){
      bad(l.l>=x&&l.r<=x+w&&l.t>=y&&l.b<=y+h,l.name+' off paper')
      for(const v of boxes.slice(i+1))bad(l.r<v.l||v.r<l.l||l.b<v.t||v.b<l.t,l.name+' touches '+v.name)
      for(const m of marks)for(const prim of m.prims)if(prim.pts){
        const points=prim.pts.map(place)
        for(let j=1;j<points.length;j++){
          const a=points[j-1],b=points[j],dx=b.x-a.x,dy=b.y-a.y
          const t=Math.max(0,Math.min(1,((l.x-a.x)*dx+(l.y-a.y)*dy)/(dx*dx+dy*dy||1)))
          const r=Math.hypot(a.x+t*dx-l.x,a.y+t*dy-l.y)
          if(!l.word)bad(r>=4.65*scale,m.key+' crosses '+l.name)
          else {
            const steps=Math.ceil(Math.hypot(dx,dy)/2)
            for(let j=0;j<=steps;j++){
              const u=a.x+j*dx/steps,v=a.y+j*dy/steps
              if(u>l.l&&u<l.r&&v>l.t&&v<l.b){bad(false,m.key+' runs through '+l.name);break}
            }
          }
        }
      }
    }
    bad(column.scrollHeight<=column.clientHeight+1&&column.scrollWidth<=column.clientWidth+1,'column clipped')
    const hits=[...pic.querySelectorAll('rect.hit')].map(q=>q.getBoundingClientRect())
    for(const [i,h] of hits.entries()){
      require(h.width>0&&h.height>0,'empty hit')
      for(const v of hits.slice(i+1))bad(v.right<h.left||h.right<v.left||v.bottom<h.top||h.bottom<v.top,'two targets touch')
    }
    require(!pic.querySelector('text,path,circle'),'SVG paint')
    result.views++
  }
  function hidden(scene,marks,words,p) {
    require(!scene.notes.length&&!scene.loose.length,'notes before the press')
    require(!words.includes(p.answer),'words gave away the answer')
    require(marks.length===1+2*optionCount&&marks.every(m=>/^(question|option[0-2]|rule[0-2])$/.test(m.id)),'stray mark')
    require(marks.filter(m=>m.id.startsWith('option')).every(m=>m.tone===(first?'ink':'home')&&m.weight===500),'unequal ink')
  }
  function worked(scene,id,p,busy) {
    require(!busy,'sound before a request')
    require(scene.loose.length===p.pieces.length && scene.notes.length,'missing example')
    const focus=scene.loose.filter(n=>n.solid)
    require(focus.length===1 && focus[0].f===answerId(id,p),'wrong opening note')
  }
  function plant(fn){try{fn()}catch{result.faults++;return}throw Error('missed a fault')}
  let optionCount
  function turn(entry,tonic){
    const {id}=entry
    current=[id,tonic,stage.state.inst,stage.state.hand].join(' ')
    const rig=()=>[stage.state.inst,stage.state.tuning,stage.state.capo,stage.state.hand].join()
    const before=rig()
    stage.showIdea(id,{tonic})
    const p=far[id](tonic.replace('s','♯').replace('b','♭'))
    require(stage.ex.id===id,'wrong idea')
    require(before===rig(),'changed the instrument')
    const start=stage.board.cur.scene
    worked(start,id,p,stage.ex.busy)
    plant(()=>worked({...start,notes:[]},id,p,false))
    plant(()=>worked(start,id,p,true))
    const lead=column.querySelector('p.read').textContent
    require(lead && !lead.includes('?') && !lead.includes('undefined'),'missing musical cue')
    read()
    column.querySelector('[data-move=guess]').click()
    const sc=stage.board.cur.scene
    optionCount=choices(id,p).length
    hidden(sc,sc.drawn,column.innerText,p)
    require(!column.innerText.includes(lead),'cue gave away the answer')
    require(pic.querySelectorAll('rect.hit').length===optionCount,'wrong choices')
    read()
    plant(()=>hidden(sc,sc.drawn,column.innerText+p.answer,p))
    plant(()=>hidden({...sc,notes:[{}]},sc.drawn,'',p))
    plant(()=>hidden(sc,[...sc.drawn,{id:'extra'}],'',p))
    column.querySelector('[data-k=iShowme]').click()
    stage.ex.stop()
    const open=stage.board.cur.scene
    require(column.innerText.includes(p.answer),'missing answer after Show me')
    require(open.loose.length===p.pieces.length,'missing piece')
    const q=open.loose.filter(n=>n.solid)
    require(q.length===1,'wrong number raised')
    require(open.loose.every((n,i)=>n.label===p.pieces[i].name&&n.midi===p.pieces[i].midi),'wrong spelling or register')
    require(q[0].f===answerId(id,p),'raised the wrong moment')
    require(open.notes.length && open.notes.every(n=>stage.scene.strings[n.s].midi+n.f===n.midi),'wrong fret')
    const original=first && stage.state.inst==='guitar' && stage.state.tuning==='standard' && !stage.state.capo
    if (original) {
      const at=p.play.find(n=>n.id===q[0].f).t
      for(const n of p.play.filter(n=>n.t===at))require(open.notes.some(r=>r.s===6-n.string&&r.f===n.fret),'lost chord tone')
    } else require(open.notes.every(n=>(n.midi-q[0].midi)%12===0),'wrong note on this instrument')
    require(open.drawn.some(m=>m.t==='line')&&open.drawn.some(m=>m.t==='text'),'missing visible ink')
    require(pic.querySelectorAll('rect.hit').length===p.pieces.length,'missing press')
    read()
    stage.closeIdea()
  }
  for(const entry of entries)for(const key of sample ? ['C','Fs'] : ['C','Db','D','Eb','E','F','Fs','G','Ab','A','Bb','B'])turn(entry,key)
  for(const inst of sample ? ['ukulele'] : ['guitar','guitar7','guitar8','bass','ukulele','banjo'])for(const hand of ['right','left']){
    stage.change({inst,hand,tuning:null,capo:hand==='left'?2:0})
    require(stage.state.inst===inst&&stage.state.hand===hand,'wrong rig')
    for(const entry of entries)turn(entry,'C')
    result.rigs++
  }
  require(result.smallest>=14,'type below 14px '+result.smallest+' '+result.label)
  return result
}
async function sweep(first=false){
  const b=await chromium.launch({args:['--mute-audio']})
  let failures=0
  try {
    for(const [width,height] of (first ? [[1720,900],[3440,1440],[1366,768]] : [[1720,900],[3440,1440]]))for(const day of [true,false]){
      if(process.env.WIDTH && Number(process.env.WIDTH)!==width)continue
      const p=await b.newPage({viewport:{width,height}}),errors=[]
      p.on('pageerror',e=>errors.push(e.message))
      await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute'+(day?'&day':''))
      await p.waitForFunction(()=>window.stage?.words&&stage.library&&stage.catalogue)
      const data=await p.evaluate(inspect,{day,first,sample:!!process.env.SAMPLE})
      console.log(width,height,day?'day':'night',data)
      failures+=data.issues.length
      if(process.env.SHOT){
        const ids=first ? await p.evaluate(async()=>Object.keys((await import('/dev/render/face/pictures/index.js')).pictures)) : ['modulation','mediants','fourths','diminished','whole','upper','counterpoint','metric']
        for(const id of ids){
          await p.evaluate(({id,day})=>{stage.change({inst:'guitar',tuning:'standard',capo:0,hand:day?'right':'left'})
            stage.showIdea(id,{seen:true})},{id,day})
          await p.waitForTimeout(480)
          await p.screenshot({path:process.env.SHOT+'/'+id+'-'+width+(day?'day':'night')+'.png'})
        }
      }
      assert.deepEqual(errors,[])
      await p.close()
      if(process.env.FIRST)break
    }
    assert.equal(failures,0)
  }finally{await b.close()}
}
module.exports={sweep}
if(require.main===module)sweep().catch(e=>{console.error(e);process.exitCode=1})
