/* PORT=41763 CHROME=/usr/bin/chromium node dev/project/handoffs/jobs/astra-fingers-that-follow/stage.cjs
   SHOT=directory saves both examples at each size. PLANT=card changes the middle song card. */
const assert = require('node:assert/strict')
const { chromium } = require(process.env.PW || 'playwright')
const { mkdirSync } = require('node:fs')
const { PORT=41763, CHROME, PLANT, SHOT } = process.env

// Two occurrences in different sections. Only the second Em7 has an Em on either side.
function songAt(at) {
  stage.open(null)
  stage.go('play')
  stage.openSong(stage.list.find(s=>s.id==='v2:four-chords-g'))
  const form = structuredClone(stage.whole()), seed = form.sections[0]
  form.title = 'Open strings'
  form.sections = [2,9].map((root,i)=>({
    ...seed, name:i?'Second':'First', id:'part-'+i, bars:3,
    chords:[[{root,q:'min'}],[{root:9,q:'m7'}],[{root,q:'min'}]]
  }))
  stage.openSong({id:'test:change',title:form.title,key:form.key,form},{at})
  return stage.song.events.map(e=>e.symbol)
}

// Inspect the grips on the cards themselves. The page's large chart is a different instrument.
function cards(plant) {
  return [...document.querySelectorAll('#under .barr button')].map((button,i)=>{
    const node = button.querySelector('.grip')
    const {grip} = stage.grips.live.find(x=>x.c.n===node).c
    if (plant==='card' && i===1) grip.notes.find(n=>n.s===1).finger = 1
    return [grip.name,grip.notes.map(n=>n.f).join(''),grip.notes.map(n=>n.finger).join('')]
  })
}

async function check(browser,width,height) {
  const page = await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('http://127.0.0.1:'+PORT+'/stage.html?flat&mute&day')
  await page.waitForFunction(() => window.stage?.words && stage.library && stage.catalogue && stage.band.ready())
  const key = k => page.locator('#panel [data-k="'+k+'"]')
  const open = symbol => page.evaluate(symbol=>stage.open({id:'chord',symbol}),symbol)
  const hand = page.locator('#panel .held_')
  async function grip(name,frets,fingers) {
    const {notes,shown,spoken} = await page.evaluate(()=>{
      const {up,big} = stage.ui.panel
      const read = g => [g.name,g.notes.map(n=>n.s).join(''),g.notes.map(n=>n.f).join(''),g.notes.map(n=>n.finger).join('')]
      return {notes:read(up),shown:read(big.grip),spoken:big.n.getAttribute('aria-label')}
    })
    assert.deepEqual(notes,[name,'012345',frets,fingers])
    assert.deepEqual(shown,notes,'the large chart uses the selected fingering')
    assert.ok(spoken.includes('string 5, fret 2, finger '+fingers[1]),spoken)
  }
  const familiar = () => grip('Em7','020000','020000')
  const kept = () => grip('Em7','020000','010000')
  const em = () => grip('Em','022000','012000')
  async function choose(k) {
    const button = key(k)
    assert.match(await button.innerText(),/keep finger 1/i)
    await button.click()
    await kept()
    assert.match(await hand.innerText(),/finger 1 stays/i)
    assert.match(await button.innerText(),/use familiar fingering/i)
    if (SHOT) {
      mkdirSync(SHOT,{recursive:true})
      await page.mouse.move(1,1)
      if (k==='keep-change') await page.waitForFunction(()=>stage.scene.title==='Em7')
      await page.screenshot({path:SHOT+'/'+k+'-'+width+'x'+height+'.png',animations:'disabled'})
    }
  }

  await open('Em7')
  await familiar()
  for(const k of ['keep-song','keep-change']) assert.equal(await key(k).count(),0)
  await open('Em')
  await em()
  await key('toEm7').click()
  assert.equal(await key('keep-change').count(),1,'offer another fingering on Em to Em7')
  await familiar()
  await choose('keep-change')
  await key('slide').fill('0')
  await em()
  await key('slide').fill('100')
  await kept()
  await key('keep-change').click()
  await familiar()
  await key('toEm7').click()
  await em()
  console.log(width+' Em to Em7, finger 2 to 1, slider and back to 2')

  const symbols = ['Am','Em7','Am','Em','Em7','Em']
  assert.deepEqual(await page.evaluate(songAt,4),symbols)
  await page.evaluate(()=>stage.change({tab:'chords',view:'shapes',shape:null,labels:'fingers',symbol:'Em7'}))
  const neck = async n => assert.deepEqual(await page.evaluate(()=>
    stage.board.cur.all.filter(o=>o.s===1 && o.f===2 && o.solid && !o.dim).map(o=>[o.finger,o.label])
  ),[[n,String(n)]],'matching Em7 neck uses the chosen finger')
  const before = await page.evaluate(cards)
  assert.deepEqual(before,[['Em','022000','012000'],['Em7','020000','020000'],['Em','022000','012000']])
  await open('Em7')
  await familiar()
  await neck(2)
  const neighbours = async () => assert.ok((await hand.innerText()).match(/\bEm\b/g)?.length>=2,'both Em neighbours are shown')
  await neighbours()
  await choose('keep-song')
  await neck(1)
  await neighbours()
  assert.deepEqual(await page.evaluate(cards,PLANT),before,'choosing finger 1 must leave song cards alone')
  await key('keep-song').click()
  await familiar()
  await neck(2)
  await key('keep-song').click()
  await kept()
  await neck(1)
  await page.evaluate(()=>stage.open(null))
  await neck(2)
  await open('Em7')
  await familiar()
  assert.deepEqual(await page.evaluate(cards),before,'reopening leaves the cards alone')
  assert.deepEqual(await page.evaluate(songAt,1),symbols)
  await open('Em7')
  await familiar()
  assert.equal(await key('keep-song').count(),0,'Am neighbours share no finger with Em7')
  console.log(width+' Em7 between two Em chords, finger 1 stays, cards unchanged, familiar on reopen and between two Am chords')

  // The same G has a different next chord later in Four Chords in G.
  for (const at of [2,10]) {
    const names = await page.evaluate(at=>{
      stage.open(null)
      stage.openSong(stage.list.find(s=>s.id==='v2:four-chords-g'),{at})
      return stage.song.events.slice(at-1,at+2).map(e=>e.symbol)
    },at)
    assert.deepEqual(names,['C','G',at===2?'D':'Dsus4'])
    await open('G')
    await grip('G','320003','210003')
    assert.equal(await key('keep-song').count(),at===2?0:1)
    if (at===10) {
      const grips = page.locator('#under [data-k=grips]')
      if (await grips.getAttribute('aria-pressed')==='false') await grips.click()
      const original = await page.evaluate(cards)
      assert.ok(original.length>=8)
      await key('keep-song').click()
      await grip('G','320003','320004')
      assert.match(await hand.innerText(),/finger 4 stays.*Dsus4/i)
      assert.deepEqual(await page.evaluate(cards),original)
    }
  }
  assert.deepEqual(errors,[])
  console.log(width+' Four Chords in G, no offer before D, finger 4 stays into Dsus4')
  await page.close()
}

;(async () => {
  const browser = await chromium.launch({executablePath:CHROME,args:['--mute-audio']})
  try {
    for(const [w,h] of [[1720,900],[3440,1440]]) await check(browser,w,h)
  } finally { await browser.close() }
})().catch(e => { console.error(e); process.exitCode=1 })
