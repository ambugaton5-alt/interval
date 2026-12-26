'use strict'
// PLANT=stale leaves the previous fingering on the chart after changing positions.
const assert = require('node:assert/strict')
const { chromium } = require(process.env.PW || 'playwright')
const { PORT=41763, CHROME, PLANT } = process.env

// Song, event, context, frets, familiar and alternate fingers, explanation.
const examples = [
  ['four-chords-g',10,'C → G → Dsus4','320003','210003','320004','Finger 4 stays down into Dsus4.'],
  ['modern-pop',4,'D → A → E','x02220','x01230','x02130','Finger 1 stays down from D.'],
  ['math-rock-58',1,'Amaj7 → Dmaj7 → Amaj7','xx0222','xx0111','xx0333','Finger 3 stays down through both changes.']
]

;(async () => {
  const browser = await chromium.launch({executablePath:CHROME,args:['--mute-audio']})
  try {
    const page = await browser.newPage({viewport:{width:1720,height:900},reducedMotion:'reduce'})
    const errors = []
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto('http://127.0.0.1:'+PORT+'/stage.html?flat&mute')
    await page.waitForFunction(()=>window.stage?.catalogue && stage.library && stage.band.ready())
    const key = k=>page.locator('#panel [data-k="'+k+'"]')
    const keep = key('keep-song'), panel = page.locator('#panel .held_')
    const open = chord=>page.evaluate(c=>stage.goTo('#/library/chords/'+c),chord)
    const songAt = (id,at)=>page.evaluate(({id,at})=>{
      stage.open(null)
      stage.go('play')
      stage.openSong(stage.list.find(t=>t.id==='v2:'+id),{at})
      return stage.song.events[at].symbol
    },{id,at})
    const hand = ()=>page.evaluate(()=>{
      const grip = stage.ui.panel.big.grip
      const strings = Array.from({length:grip.n},(_,s)=>grip.notes.find(o=>o.s===s))
      return ['f','finger'].map(k=>strings.map(o=>o?.[k]??'x').join(''))
    })
    for (const [id,at,context,frets,familiar,alternate,words] of examples) {
      const chord = await songAt(id,at)
      await open(chord)
      const usual = async () => {
        assert.deepEqual(await hand(),[frets,familiar],'the large chart must start with familiar fingers')
        assert.equal(await keep.getAttribute('aria-pressed'),'false')
        assert.ok((await panel.innerText()).includes(context),await panel.innerText())
      }
      await usual()
      await keep.click()
      assert.deepEqual(await hand(),[frets,alternate])
      assert.equal(await keep.getAttribute('aria-pressed'),'true')
      assert.ok((await panel.innerText()).includes(words),await panel.innerText())
      await keep.click()
      await usual()
      await keep.click()
      const previous = await page.evaluateHandle(()=>stage.ui.panel.big.grip)
      await key('way1').click()
      assert.notEqual((await hand())[0],frets)
      await key('way0').click()
      if (PLANT==='stale') await page.evaluate(g=>stage.ui.panel.big.set(g),previous)
      await previous.dispose()
      await usual()
      await keep.click()
      await open('Em')
      assert.deepEqual(await hand(),['022000','012000'])
      await open(chord)
      await usual()
      console.log(context+'  '+familiar+' → '+alternate+'. Reset after a different grip and page.')
    }
    await open(await songAt('four-chords-g',2))
    assert.deepEqual(await hand(),['320003','210003'])
    assert.equal(await keep.count(),0,'Intro G before D has no gain')
    assert.deepEqual(errors,[])
    console.log('C → G → D in the Intro has no offer.')
  } finally { await browser.close() }
})().catch(e=>{ console.error(e); process.exitCode=1 })
