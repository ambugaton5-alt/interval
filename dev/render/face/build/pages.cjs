// Serve Face with serve.mjs. Use a new browser context per light and size.
const {chromium} = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')
async function run({day,which}) {
  await document.fonts.ready
  const {signsOf,sizes} = await import('/dev/render/face/signs.js')
  const ctx=document.createElement('canvas').getContext('2d')
  const panel=document.querySelector('#idea')
  const need=(ok,msg)=>{if(!ok) throw Error(msg+' ('+[stage.state.inst,stage.state.tuning,stage.state.hand,stage.ex?.id]+')')}
  const press=k=>{
    const b=panel.querySelector('[data-k="i'+k+'"]')
    need(b,'missing '+k+' '+panel.innerText)
    b.click()
  }
  const result={views:0,rigs:0,faults:0,minType:Infinity,scroll:0}
  function fault(f) {
    try { f() } catch { result.faults++; return }
    throw Error('undetected planted fault')
  }
  function inspect() {
    const sheet=stage.board.cur, {scene,ppm:k,view:[x0,y0]}=sheet, {pic}=stage.M.idea
    need(stage.state.night!==day,'light')
    need(scene.drawn?.length && !document.querySelector('#pic :not(.hit)'),'printed picture')
    need(!/undefined|NaN/.test(panel.textContent),'copy')
    need(!scene.notes.some(n=>n.f>stage.M.to||n.midi!==scene.strings[n.s].midi+n.f),'unplayable')
    need(scene.notes.filter(n=>n.solid).length+(scene.loose?.length||0)<=2,'too many pieces')
    need(panel.scrollWidth<=panel.clientWidth+1,'wide '+panel.innerText)
    result.scroll=Math.max(result.scroll,panel.scrollHeight-panel.clientHeight)
    const ink=signsOf(sheet,sizes(k)).filter(m=>m.item && m.key.startsWith('d'))
    const labels=[]
    for(const mark of ink) for(const p of mark.prims) {
      for(const [a,b] of p.pts || p.rings?.flat() || (p.p?[p.p]:[])) {
        const x=(a-x0)*k-pic.x,y=(b-y0)*k-pic.y
        const r=k*((p.r||0)+(p.w||0)/2)
        need(x>=r && y>=r && x+r<=pic.w && y+r<=pic.h,'outside '+mark.key)
      }
      if(p.k!=='type') continue
      const x=(p.p[0]-x0)*k-pic.x,y=(p.p[1]-y0)*k-pic.y
      ctx.font=(p.weight||600)+' 500px '+(p.face||'FaceSans')+', FaceAcc'
      const z=p.size*k/500, ink=ctx.measureText(p.text), cap=ctx.measureText(/^[A-G0-9]$/.test(p.text)?p.text:'E')
      const baseline=y+z*(cap.actualBoundingBoxAscent-cap.actualBoundingBoxDescent)/2
      const r=z*(ink.actualBoundingBoxLeft+ink.actualBoundingBoxRight)/2
      const t=baseline-z*ink.actualBoundingBoxAscent,b=baseline+z*ink.actualBoundingBoxDescent
      need(x-r>=0&&x+r<=pic.w&&t>=0&&b<=pic.h,'off page '+p.text)
      for(const q of labels) need(q.l>=x+r||q.r<=x-r||q.t>=b||q.b<=t,'overlap '+q.name+' / '+p.text)
      labels.push({name:p.text,l:x-r,r:x+r,t,b})
      result.minType=Math.min(result.minType,p.size*k)
    }
    need(labels.length,'no words')
    result.views++
  }
  function verify(scene,count) {
    need(scene.notes.length===count,'scale size')
    for(const [i,p] of scene.notes.entries()) need(p.midi===scene.notes[0].midi+[0,2,4,5,7,9,11,12][i],'interval')
    need(!scene.drawn.some(m=>m.id.startsWith('box')),'early box')
  }
  for(const inst of ['guitar','guitar7','guitar8','bass','ukulele','banjo']) for(const hand of ['right','left']){
    stage.change({inst,tuning:null,capo:0,hand})
    for(const {id:tuning} of stage.model.controls(stage.state).find(c=>c.id==='tuning').items) {
      stage.change({tuning})
      const was=JSON.stringify([stage.state,stage.song?.id])
      result.rigs++
      if(which!=='line'){
        stage.showIdea('build',{practice:true})
        const first=stage.scene.notes[0]
        need(first?.midi%12===7,'home')
        const see=()=>stage.board.cur.scene
        verify(see(),1); inspect()
        stage.ex.touch(first.s,first.f+1)
        verify(see(),1); inspect()
        fault(()=>verify({...see(),drawn:[...see().drawn,{id:'box0'}]},1))
        fault(()=>verify({...see(),notes:[first,first]},1))
        for(const [i,d] of [2,4,5,7,9,11,12].entries()) {
          stage.ex.touch(first.s,first.f+d); verify(see(),i+2); inspect()
        }
        const before=see()
        fault(()=>verify({...before,notes:before.notes.map((p,i)=>i===3?{...p,midi:p.midi+1}:p)},8))
        press('Acrossstrings')
        inspect()
        need(see().notes.length===8 && see().notes.every((n,i)=>n.midi===before.notes[i].midi),'changed pitch')
        need(new Set(see().notes.map(p=>p.s)).size>1,'no string crossing')
        press('Again'); verify(see(),1); inspect()
        press('done')
        need(was===JSON.stringify([stage.state,stage.song?.id]),'build return')
      }
      if(which!=='build'){
        stage.showIdea('line')
        inspect()
        press('Practice'); inspect()
        const ex=stage.ex
        for (const [i,{c}] of ex.line().entries()) {
          const places=[]
          for(const [s,r] of stage.scene.strings.entries()) for(let f=r.start;f<=stage.M.to;f++) places.push({s,f,pc:(r.midi+f)%12})
          const off=places.find(n=>!c.tones.includes(n.pc)),on=places.find(n=>c.tones.includes(n.pc))
          ex.touch(off.s,off.f);need(!ex.line()[i].p,'non-member accepted')
          ex.touch(on.s,on.f);need(ex.line()[i].p?.midi%12===on.pc,'member lost')
          inspect()
        }
        press('done')
        need(was===JSON.stringify([stage.state,stage.song?.id]),'line return')
      }
    }
  }
  return result
}
;(async()=>{
  const b=await chromium.launch({args:['--mute-audio']})
  try {
    for(const [width,height] of [[1720,900],[3440,1440]]) for(const day of [true,false]){
      const p=await b.newPage({viewport:{width,height},colorScheme:'dark'}), errors=[]
      p.on('pageerror',e=>errors.push(e.message))
      await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute'+(day?'&day':''))
      await p.waitForFunction(()=>window.stage?.words?.t&&stage.catalogue&&stage.library)
      console.log(width,height,day?'day':'night',await p.evaluate(run,{day,which:process.argv[2]}))
      assert.deepEqual(errors,[])
      await p.close()
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
