// Start serve.mjs first. Disposable profile, the stage's own transport,
// and a muted Chromium. Inspect what the players receive and when the
// picture changes. This cannot tell us how the room sounds.
const assert=require('node:assert/strict')
const {chromium}=require(process.env.PW || 'playwright')
;(async()=>{
  const b=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']})
  try {
    const page=await b.newPage({viewport:{width:1366,height:768},colorScheme:'dark'}), errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute#/fretboard/explain?demo=D08')
    await page.waitForFunction(()=>window.stage?.ex?.id==='line')
    await page.evaluate(()=>stage.band.open())
    const result=await page.evaluate(()=>{
      const need=(ok,message)=>{ if(!ok)throw Error(message) }
      const ex=stage.ex
      need(!ex.practice,'demo')
      need(!ex.line()[1].p && !stage.board.cur.scene.drawn.some(m=>m.id==='join1'),'answer shown')
      stage.closeIdea()
      let count=0
      for (const track of stage.list) {
        stage.openSong(track)
        const before=JSON.stringify([stage.state,stage.song.events])
        const want=stage.song.events.map(e=>e.name).filter((n,i)=>!i||stage.song.events[i-1].name!==n).slice(0,4)
        stage.showIdea('line',{seen:true})
        const got=stage.ex.line().map(a=>a.c.name)
        need(JSON.stringify(got)===JSON.stringify(want),track.title+' '+want+' vs '+got)
        stage.closeIdea()
        need(before===JSON.stringify([stage.state,stage.song.events]),'changed song')
        count++
      }
      stage.goTo('#/practice/lens.E14')
      need(stage.ex.practice && stage.ex.line().every(a=>!a.p),'E14')
      document.querySelector('[data-k=iGtoC]').click()
      const task=stage.ex
      // Start with a miss, then use chord tones other than the example.
      task.touch(3,5)
      need(!task.line()[0].p,'C is outside G')
      for(const [s,f] of [[3,0],[3,0],[3,4],[4,5]]) task.touch(s,f)
      need(task.line().map(a=>a.p?.midi).join()==='55,55,59,64','player’s line lost')
      document.querySelector('[data-k=iTryagain]').click()
      need(!stage.board.cur.scene.drawn.some(m=>m.id.startsWith('member')),'help did not leave')
      document.querySelector('[data-k=iExample]').click()
      document.querySelector('[data-k=iShowme]').click()
      return count
    })
    console.log('Song and return',result)
    for(const backing of [false,true]){
      await page.click('[data-k="iHear'+backing+'"]')
      await page.waitForFunction(()=>stage.rhythm.at?.plan && stage.ex.busy && stage.band.status()==='round')
      const got=await page.evaluate(async()=>{
        const capture=[], start=performance.now()
        while(stage.ex.busy && performance.now()-start<12000) {
          const q=stage.rhythm.at
          if (q && stage.band.status()==='round') {
            const i=stage.ex.at
            if (capture.at(-1)?.i!==i) {
              const pluck=q.plan.events.filter(e=>e.k==='pluck')[i]
              const others=q.plan.events.filter(e=>e.inst==='bass'&&e.k==='on')
              capture.push({i,t:pluck?.t,beat:q.beat,midi:pluck?.n,neck:stage.scene.notes[0]?.midi,
                ink:stage.board.cur.scene.loose[0]?.midi,bass:others[i]?.n})
            }
          }
          await new Promise(requestAnimationFrame)
        }
        return capture
      })
      console.log(backing?'With the chords':'Line alone',got)
      assert.deepEqual(got.map(q=>q.midi),[59,60,59,60])
      assert.deepEqual(got.map(q=>q.bass==null?null:q.bass%12),backing?[7,0,7,0]:[null,null,null,null])
      for(const q of got) {
        assert.equal(q.t,q.i*1.6)
        assert.equal(q.neck,q.midi)
        assert.equal(q.ink,q.midi)
        assert.ok(q.beat>=q.t && q.beat<q.t+1.6)
      }
    }
    await page.click('[data-k="iHearchords"]')
    await page.waitForFunction(()=>stage.rhythm.at?.plan && stage.ex.busy && stage.band.status()==='round')
    const guitar=await page.evaluate(()=>stage.rhythm.at.plan.events.filter(e=>e.k==='pluck').length)
    assert.equal(guitar,0)
    await page.locator('[data-k="iplay"]').click()
    await page.locator('#pic .hit').nth(2).press('Enter')
    assert.equal(await page.evaluate(()=>stage.ex.busy),true)
    await page.locator('[data-k="iplay"]').click()
    assert.equal(await page.evaluate(()=>stage.ex.busy),false)
    assert.deepEqual(errors,[])
  } finally { await b.close() }
})().catch(e=>{console.error(e);process.exitCode=1})
