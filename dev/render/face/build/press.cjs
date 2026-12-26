// Exercise the neck itself, return to the song, and compare the playback
// cues with the notes as written in the demonstration.
const {chromium}=require(process.env.PW || 'playwright')
const assert=require('node:assert/strict')
;(async()=>{
  const browser=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']})
  try {
    const page=await browser.newPage({viewport:{width:1366,height:768}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const btn=k=>page.locator('[data-k="i'+k+'"]').click()
    const notes=()=>page.evaluate(()=>stage.scene.notes.map(n=>n.midi))
    await page.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute#/practice/lens.E09')
    await page.waitForFunction(()=>window.stage?.ex?.id==='build')
    for(const f of [1,2,4,5,7,9,11,12]){
      const {x,y}=await page.evaluate(f=>stage.board.where(3,f),f)
      await page.mouse.click(x,y)
      if(f===1)assert.deepEqual(await notes(),[55])
    }
    const want=[55,57,59,60,62,64,66,67]
    assert.deepEqual(await notes(),want)
    const hear=async k=>{
      await page.evaluate(()=>{
        window.lit=[]
        const record=()=>{
          const current=stage.scene.notes.find(n=>n.solid)?.midi
          if(stage.atlas.playing && current!==lit.at(-1)) lit.push(current)
        }
        const observer=new MutationObserver(record)
        observer.observe(document.querySelector('#idea'),{childList:true})
        window.finish=()=>{observer.disconnect();return lit}
      })
      await btn(k)
      await page.waitForFunction(()=>!stage.atlas.playing)
      return page.evaluate(()=>finish())
    }
    const halves=await hear('Halfsteps')
    assert.deepEqual(halves.slice(-4),[59,60,66,67])
    await btn('Acrossstrings')
    assert.deepEqual(await notes(),want)
    const scale=await hear('play')
    assert.deepEqual(scale.slice(-8),want)
    await page.locator('#pic .hit').nth(6).press('Enter')
    assert.deepEqual(await page.evaluate(()=>stage.scene.notes.filter(n=>n.solid).map(n=>[n.s,n.f])),[[5,2]])
    await btn('Again')
    assert.equal(await page.evaluate(()=>stage.board.cur.scene.drawn.some(m=>m.id==='step1')),false)
    await btn('done')
    await page.evaluate(()=>{stage.change({inst:'ukulele',tuning:'ukuleleHighG',capo:7});stage.showIdea('build')})
    assert.deepEqual(await notes(),[])
    await btn('Withoutcapo')
    assert.equal((await notes()).length,1)
    await page.keyboard.press('Escape')
    assert.equal(await page.evaluate(()=>stage.state.capo),7)
    assert.deepEqual(errors,[])
    console.log('8 fret presses, half steps',halves.slice(-4).join(' '),'across strings',scale.slice(-8).join(' '),'capo restored')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
