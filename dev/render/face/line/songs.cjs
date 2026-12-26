const {chromium}=require(process.env.PW||'playwright')
const assert=require('node:assert/strict')
;(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME,args:['--mute-audio']})
  try {
    const p=await b.newPage({viewport:{width:1720,height:900},reducedMotion:'reduce'})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto('http://127.0.0.1:'+(process.env.PORT||41761)+'/stage.html?flat&mute#/fretboard/explain?demo=D08')
    await p.waitForFunction(()=>window.stage?.ex?.id==='line')
    const result=await p.evaluate(async()=>{
      stage.closeIdea()
      const {read}=await import('/dev/render/face/view-chords.js')
      let total=0
      for(const t of stage.list){
        stage.openSong(t)
        const before=JSON.stringify([stage.song.events,stage.state])
        stage.holdOne(7)
        document.querySelector('[data-k=iHandmove]').click()
        const cols=stage.ex.line()
        for(const q of cols){
          const e=stage.song.events.find(x=>x.section===q.section&&x.bar===q.bar&&x.i===q.i)
          if (!e||!q.hit||q.name!==e.name||!read(e.name).tones.some(n=>!n.guest && n.pc===q.p.midi%12))
            throw Error(t.title+' '+JSON.stringify(q))
          total++
        }
        stage.closeIdea()
        if(before!==JSON.stringify([stage.song.events,stage.state]))throw Error('return '+t.title)
      }
      return [stage.list.length,total]
    })
    assert.deepEqual(errors,[])
    console.log(result[0]+' songs, '+result[1]+' sounding positions. All Move notes belong. All song states returned.')
  } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
