// Run beside serve.mjs. The band uses its own clock in a fresh, muted browser.
const {chromium} = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')
;(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME,args:['--mute-audio','--autoplay-policy=no-user-gesture-required']})
  try {
    const page=await b.newPage({viewport:{width:1720,height:900},reducedMotion:'reduce'}), errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
    if(process.env.PLANT) await page.route('**/line/page.js',async r=>{
      const response=await r.fetch(), code=await response.text()
      const body=code.replace('if (copies)', 'if (true)')
      assert.notEqual(body,code)
      await r.fulfill({response,body})
    })
    await page.goto('http://127.0.0.1:'+(process.env.PORT||41761)+'/stage.html?flat&day&mute')
    await page.waitForFunction(()=>window.stage?.words && stage.library && stage.catalogue && stage.band.ready())
    await page.evaluate(()=>{stage.openSong(stage.list.find(x=>x.id==='v2:four-chords-g'));stage.holdOne(7)})
    assert.equal(await page.evaluate(()=>stage.ex?.id),'line')
    const tap=k=>page.locator('[data-k="'+k+'"]').first().click({timeout:3500})
    const roles=()=>page.evaluate(()=>stage.ex.line().slice(0,4).map(q=>q.number))
    assert.deepEqual(await roles(),['♭3','5','1','4'])
    const where=async(s,f)=>page.evaluate(([s,f])=>stage.board.where(s,f),[s,f])
    const {x,y}=await where(4,8)
    await page.mouse.click(x,y)
    const neck=()=>page.evaluate(()=>stage.scene.notes.map(q=>[q.s,q.f]))
    assert.deepEqual(await neck(),[[4,8]],'one fret only')
    await page.mouse.down()
    await page.waitForTimeout(550)
    assert.ok((await neck()).length>1,'long press shows copies')
    await page.mouse.up()
    assert.deepEqual(await neck(),[[4,8]])
    const gripCount=await page.locator('#idea .one-grips .grip').count()
    assert.equal(gripCount,3,'G belongs to three grips')
    if(process.env.SHOTS) for(const [width,height] of [[1720,900],[3440,1440]]) {
      await page.setViewportSize({width,height})
      for(const v of ['line','steps']){
        await tap('iChart'+v)
        await page.waitForTimeout(350)
        await page.screenshot({path:process.env.SHOTS+'/'+v+'-'+width+'.png'})
      }
    }
    await page.setViewportSize({width:1720,height:900})
    await tap('iHandmove')
    assert.ok(await page.evaluate(()=>stage.ex.line().every(q=>q.hit)))
    assert.deepEqual(await roles(),['♭3','5','1','3'])
    await tap('iHandhold')
    const drag=await page.evaluate(()=>{
      const {pic}=stage.M.idea, x=b=>{for(let x=pic.x;x<pic.x+pic.w;x++) if(stage.ex.beatAt(x)>=b)return x}
      return [x(2.3),x(9.5),pic.y+pic.h/2]
    })
    await page.mouse.move(drag[0],drag[2]);await page.mouse.down()
    await page.mouse.move(drag[1],drag[2],{steps:4});await page.mouse.up()
    assert.deepEqual(await page.evaluate(()=>stage.ex.win),{a:2,z:10})
    await tap('iplay')
    await page.waitForFunction(()=>stage.ex.busy && stage.rhythm.at && !stage.rhythm.at.plan.counting)
    const snap=()=>page.evaluate(()=>[stage.rhythm.at.plan,stage.ex.line().map(c=>c.p.midi)].map((v,i)=>i?v:v.round))
    // The scheduler advances startFrame by exactly one plan per cycle.
    // Check the sample at cycle zero, including after the key change is heard.
    const clock=()=>page.evaluate(()=>{
      const t=IntervalBand.transport
      return [t.startFrame-t.cycle*Math.round(8*60/92*t.sr),t.gen]
    })
    const origin=await clock(), before=await snap()
    assert.ok(origin.every(Number.isFinite))
    await tap('iGuideoff')
    assert.deepEqual((await snap())[1],before[1])
    assert.deepEqual(await clock(),origin)
    await tap('iPrintfaint');await tap('iPrinthome')
    assert.deepEqual((await snap())[1],before[1])
    assert.deepEqual(await clock(),origin)
    await tap('ihome');await tap('iKeyA')
    assert.ok(await page.evaluate(()=>stage.ex.busy))
    assert.deepEqual(await clock(),origin)
    await page.waitForFunction(()=>stage.ex.line()[0].name==='F♯m',null,{timeout:17000})
    assert.deepEqual(await clock(),origin)
    await tap('iplay')
    assert.ok(!await page.evaluate(()=>stage.ex.busy))
    await page.keyboard.press('Escape')
    assert.equal(await page.evaluate(()=>stage.state.tonic),'G')
    for(const addr of ['#/library/practice?step=one&note=G','#/fretboard/explain?demo=D08','#/practice/lens.E14','#/practice/lens.P02.3','#/practice/lens.P03.3','target']){
      const id=await page.evaluate(a=>{
        if(a==='target') stage.showIdea(a);else stage.goTo(a,{title:'One note'})
        return stage.ex?.id
      },addr)
      assert.equal(id,'line',addr);await page.evaluate(()=>stage.closeIdea())
    }
    assert.deepEqual(errors,[])
    console.log('One note passed · Hold, Move, one place and long press, three grips, two charts, loop [2,10), guide, print, key, six old entrances')
  } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
