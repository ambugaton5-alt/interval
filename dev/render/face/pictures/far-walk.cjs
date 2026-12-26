'use strict'
// Follow the actual keys and paper targets, including the hidden question.
const { chromium }=require(process.env.PW || 'playwright')
const assert=require('node:assert/strict')
;(async()=>{
  const browser=await chromium.launch({args:['--mute-audio']})
  try {
    const page=await browser.newPage({viewport:{width:1720,height:900}}),errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute&day')
    await page.waitForFunction(()=>window.stage?.words&&stage.library&&stage.catalogue)
    const state=()=>page.evaluate(()=>{
      const {scene}=stage.board.cur
      return {names:scene.loose.map(n=>n.label),text:document.querySelector('#idea').innerText,
        raised:scene.loose.find(n=>n.solid)?.f,tonic:stage.state.tonic,notes:scene.notes.length,busy:stage.ex.busy}
    })
    for(const id of ['modulation','mediants','upper','diminished','whole','fourths','counterpoint','metric']){
      await page.evaluate(id=>stage.showIdea(id),id)
      const paper=page.locator('#pic rect.hit')
      const worked=await state()
      assert(!worked.busy && worked.notes>0 && worked.names.length && worked.raised!=null,id+' opening')
      await page.locator('#idea [data-move=guess]').press('Enter')
      assert.equal(await paper.count(),3)
      assert.equal((await state()).notes,0)
      const opt=paper.nth(1), name=await opt.getAttribute('aria-label')
      await opt.click()
      const first=await state()
      assert(first.text.includes(name))
      assert(first.names.length>=5)
      const pos=first.raised===0?1:0
      await paper.nth(pos).click()
      assert.equal((await state()).raised,pos)
      const last=first.names.length-1
      await paper.nth(last).press('Enter')
      assert.equal((await state()).raised,last)
      await page.locator('[data-k=ihome]').click()
      await page.locator('[data-k=ihG]').click()
      const transposed=await state()
      assert(!transposed.busy && transposed.notes>0 && transposed.tonic==='G')
      assert.notDeepEqual(transposed.names,worked.names)
      await page.locator('[data-k=iAskagain]').click()
      await page.locator('[data-k=ihome]').click()
      await page.locator('[data-k=ihFs]').click()
      const next=await state()
      assert.equal(next.tonic,'Fs')
      assert.deepEqual(next.names,[])
      assert.equal(next.notes,0)
      await page.locator('[data-k=iShowme]').click()
      const opened=await state()
      assert.equal(opened.names.length,first.names.length)
      assert.notDeepEqual(opened.names,first.names)
      await page.locator('[data-k=iAskagain]').click()
      assert.deepEqual((await state()).names,[])
      console.log(id,first.names.length,'pieces, press, Enter, F sharp, clear')
      await page.locator('[data-k=idone]').click()
    }
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
