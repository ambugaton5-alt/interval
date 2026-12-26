'use strict'
// Run against serve.mjs. Ask the printed sheet and the actual scene separately.
// Work in absolute cents from the sounding string, including its physical start.
const {chromium} = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')
async function matrix(day) {
  const {signsOf, sizes} = await import('/dev/render/face/signs.js')
  const pen = document.createElement('canvas').getContext('2d')
  const result = {rigs:0, views:0, smallest:Infinity, faults:0, trials:0}
  const require = (ok, msg) => { if (!ok) throw Error(msg) }
  require(stage.state.night === !day, 'wrong light')
  await document.fonts.ready
  const column = document.querySelector('#idea')
  const pick = key => column.querySelector('[data-k="i' + key + '"]').click()
  const notes = () => stage.scene.notes
  const drawn = () => stage.board.cur.scene.drawn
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
    const overlap = (a,b) => a.l < b.r && b.l < a.r && a.b > b.t && b.b > a.t
    for (const [j,a] of labels.entries()) {
      for (const b of labels.slice(j+1)) require(!overlap(a,b),a.name+' and '+b.name)
      for (const m of marks) for (const p of m.prims) if (p.pts) {
        const v = p.pts.map(place), xs=v.map(i=>i.x), ys=v.map(i=>i.y)
        require(!overlap(a,{l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)}), a.name+' crosses '+m.key)
      }
    }
    require(column.scrollHeight <= column.clientHeight+1 && column.scrollWidth <= column.clientWidth+1,'scroll '+column.innerText)
    require(stage.M.to === stage.scene.frets.count,'partial neck')
    require(!document.querySelector('#pic *'),'stray SVG')
    result.views++
  }
  function secret(ns, marks, n) {
    require(ns.length === n && !ns.some(x=>!x.solid),'answer on neck')
    require(!marks.find(m=>['row1','stop1','join','octave'].includes(m.id)),'answer on paper')
    require(!column.querySelector('.told').textContent.includes('half step'),'distance in words')
  }
  function plant(fn) {
    try { fn() } catch { result.faults++; return }
    throw Error('missed a planted fault')
  }
  const ids = l=>l.map(q=>q.s*100+q.f).sort().join(',')
  function check(want,got) {
    require(ids(want)===ids(got),'expected '+ids(want)+' read '+ids(got))
    require(got.every(q=>stage.scene.strings[q.s].midi+q.f===q.midi),'wrong pitch')
  }
  for (const inst of ['guitar','guitar7','guitar8','bass','ukulele','banjo']) for (const hand of ['left','right']) {
    if (stage.ex) pick('done')
    stage.change({inst,hand,capo:0,tuning:null})
    const choices=stage.model.controls(stage.state).find(c=>c.id==='tuning').items
    for (const {id:tuning} of choices) {
      if (stage.ex) pick('done')
      stage.change({tuning,capo:hand==='right'?0:3})
      require(stage.state.inst===inst&&stage.state.tuning===tuning,'wrong tuning')
      stage.showIdea('places')
      const [ref]=notes(), dots=[]
      stage.scene.strings.forEach(({midi,start},s)=>{
        for(let f=Math.max(start,stage.state.capo);f<=stage.scene.frets.count;f++)
          dots.push({s,f,midi:midi+f})
      })
      result.rigs++
      for (const mode of ['same','octave','name']) {
        pick('Find'+mode)
        const given=mode==='name'?[]:[ref]
        const want=dots.filter(p=>{
          const d=Math.abs((p.midi-ref.midi)*100)
          return mode==='same' ? !d && p.s!==ref.s : mode==='octave'? d===1200 : d%1200===0
        })
        secret(notes(),drawn(),given.length)
        check(given,notes()); read()
        plant(()=>secret([...notes(),want[0]],drawn(),given.length))
        plant(()=>secret(notes(),[...drawn(),{id:'row1'}],given.length))
        const tap=want[0]
        require(stage.ex.touch(tap.s,tap.f,true),'unplayable target')
        secret(notes(),drawn(),given.length)
        stage.ex.touch(tap.s,tap.f)
        check([...given,tap],notes()); read()
        pick('Showall')
        check([...given,...want],notes()); read()
        plant(()=>check([...given,...want],notes().slice(1)))
        pick('Hide'); secret(notes(),drawn(),given.length)
        const off=dots.find(p=>p.s!==ref.s&&!want.some(q=>q.s===p.s&&q.f===p.f))
        stage.ex.touch(off.s,off.f); read()
        const near=notes().find(p=>p.role==='colour')
        const d=p=>Math.abs(p.s-off.s)+Math.abs(p.f-off.f)
        require(want.some(p=>ids([near])===ids([p]))&&d(near)===Math.min(...want.map(d)),'wrong correction')
        result.trials++
      }
      pick('Findsame');pick('Chooseasound')
      stage.ex.touch(dots[0].s,dots[0].f);check([dots[0]],notes());read()
    }
  }
  return result
}
;(async()=>{
  const browser=await chromium.launch({args:['--mute-audio']})
  try {
    for(const [width,height] of [[1720,900],[3440,1440]]) for (const day of [true,false]){
      const p=await browser.newPage({viewport:{width,height}}), errors=[]
      p.on('pageerror',e=>errors.push(e.message))
      await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute'+(day?'&day':''))
      await p.waitForFunction(()=>window.stage?.words?.t&&stage.catalogue&&stage.library)
      console.log(width,height,day?'day':'night',await p.evaluate(matrix,day))
      assert.deepEqual(errors,[])
      if(process.env.SHOT) {
        await p.evaluate(({day,width})=>{
          document.querySelector('[data-k="idone"]').click()
          stage.change({inst:'guitar',capo:0,hand:day?'right':'left',tuning:'standard'})
          stage.showIdea('places',{route:{kind:width===3440?'octave':'same'}})
          if(width===3440 || day) stage.ex.touch(3,width===3440?16:4)
        },{day,width})
        await p.waitForTimeout(850)
        await p.screenshot({path:process.env.SHOT+width+(day?'day':'night')+'.png'})
      }
      await p.close()
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
