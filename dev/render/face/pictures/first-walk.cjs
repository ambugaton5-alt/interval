'use strict'
// Browser check of real pointer, Enter and Space, including changing key
// during an audition. PW points to Playwright. Start serve.mjs first.
const { chromium } = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')
;(async()=>{
  const b=await chromium.launch({args:['--mute-audio']})
  try {
    const p=await b.newPage({viewport:{width:1720,height:900}})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute&day')
    await p.waitForFunction(()=>window.stage?.words&&stage.library&&stage.catalogue,null,{timeout:90000})
    const ids=Object.keys((await import('./index.js')).pictures)
    const hits=p.locator('#pic rect.hit'), column=p.locator('#idea')
    const press=key=>column.locator('[data-k='+key+']').click()
    const state=()=>p.evaluate(()=>{
      const scene=stage.board.cur.scene
      return {focus:scene.loose.find(q=>q.solid)?.f,names:scene.loose.map(q=>q.label),
        text:document.querySelector('#idea').innerText,n:scene.notes.length,
        tonic:stage.state.tonic,busy:stage.ex.busy}
    })
    for (const id of ids) {
      await p.evaluate(id=>stage.showIdea(id),id)
      const worked=await state()
      assert(!worked.busy && worked.n>0 && worked.names.length && worked.focus!=null,id+' opening')
      await column.locator('[data-move=guess]').press('Enter')
      assert.equal((await state()).n,0)
      const last=hits.last(), choice=await last.getAttribute('aria-label')
      await last.click()
      await p.evaluate(()=>stage.ex.stop())
      const open=await state()
      assert(open.text.includes(choice)&&open.n>0)
      const j=open.focus===0?1:0
      await hits.nth(j).click()
      assert.equal((await state()).focus,j)
      await hits.last().press('Enter')
      assert.equal((await state()).focus,open.names.length-1)
      await hits.first().press('Space')
      assert.equal((await state()).focus,0)
      await press('ihome')
      await press('ihG')
      const transposed=await state()
      assert(!transposed.busy && transposed.n>0 && transposed.tonic==='G')
      assert.notDeepEqual(transposed.names,worked.names)
      if (id==='borrowed') assert.match(transposed.text,/Follow E down to E♭, then D\./)
      await press('iAskagain')
      await press('ihome')
      await press('ihFs')
      const hidden=await state()
      assert(!hidden.busy&&!hidden.n&&!hidden.names.length&&hidden.tonic==='Fs')
      await press('iShowme')
      await p.evaluate(()=>stage.ex.stop())
      const changed=await state()
      assert(changed.names.length===open.names.length)
      assert.notDeepEqual(changed.names,open.names)
      await press('iAskagain')
      assert.equal((await state()).n,0)
      await press('idone')
      console.log(id,open.names.length,'notes, press, Enter, Space, F sharp, clear')
    }
    assert.deepEqual(errors,[])
  } finally { await b.close() }
})().catch(e=>{console.error(e);process.exitCode=1})
