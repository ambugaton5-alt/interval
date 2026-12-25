// Start node dev/render/face/serve.mjs first. Set CHROMIUM to a local binary.
// SHOTS and RECORD opt into writing evidence. No microphone or saved profiles.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const url='http://127.0.0.1:'+(process.env.PORT||41760)+'/homes/index.html'
const shots=process.env.SHOTS
const record=process.env.RECORD
const eq=assert.deepEqual

async function run(browser){
  const page=await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(6000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(!r.ok()) errors.push(r.url()+' '+r.status())})
  // Observe precisely the signal connected to this disposable page's output.
  await page.addInitScript(()=>{
    const connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(...args){
      if(args[0]===this.context.destination){
        window.capture??=this.context.createMediaStreamDestination()
        connect.call(this,capture)
      }
      return connect.apply(this,args)
    }
  })
  await page.goto(url)
  await page.evaluate(()=>document.fonts.ready)
  const click=x=>page.locator(x).click()
  const press=k=>page.keyboard.press(k)
  const select=(id,value)=>page.selectOption('#'+id,String(value))
  const text=x=>page.locator(x).innerText()
  const shot=async name=>{
    await page.mouse.move(0,0)
    await page.waitForTimeout(130)
    if(shots) await page.screenshot({path:path.join(shots,name+'.jpg'),quality:94})
  }
  async function fit(){
    const r=await page.evaluate(()=>{
      const rect=e=>e.getBoundingClientRect()
      const board=rect(document.querySelector('#neck')), sheet=rect(document.querySelector('figure'))
      const boxes=[...document.querySelectorAll('figure .label, figure .clay')].map(e=>[e.textContent,rect(e)])
      for(const [t,a] of boxes){
        if(a.x<sheet.x-1 || a.y<sheet.y-1 || a.right>sheet.right+1 || a.bottom>sheet.bottom+1)
          throw Error('Outside plate '+t)
        for(const [u,b] of boxes)
          if(a!==b && a.x<b.right && b.x<a.right && a.y<b.bottom && b.y<a.bottom) throw Error('Overlap '+t+' / '+u)
      }
      if(document.documentElement.scrollHeight>innerHeight || document.documentElement.scrollWidth>innerWidth)
        throw Error('Page exceeds window '+document.documentElement.scrollHeight+' / '+innerHeight)
      return Math.round(board.y)
    })
    return r
  }
  async function blind(){
    eq(await text('#error'),'')
    assert.doesNotMatch(await text('main'),/\b[ABCDEFG][♯♭]?\b|Dorian|major|sixth|seventh/)
    eq(await page.locator('#neck button[aria-label*=" · B"]').count(),0)
  }
  for(const [width,height] of [[1720,900],[3440,1440]]){
    await page.setViewportSize({width,height})
    for(const light of ['day','night']){
      if(await text('#light')!==(light==='day'?'Night':'Day')) await click('#light')
      await click('#reset')
      const y=await fit()
      await blind()
      await shot(width+'-'+light+'-ear')
      await click('#listen')
      await blind()
      await press('1')
      await blind()
      eq(await fit(),y)
      await click('[aria-label="String 3 · fret 7"]')
      await blind()
      await press('n')
      eq(await text('h1'),'B is the bright sixth.')
      eq(await fit(),y)
      await shot(width+'-'+light+'-dorian')
      await click('#actions button:text-is("Chords")')
      assert.match(await text('#words'),/Both chords contain D/)
      eq(await fit(),y)
      assert.match(await text('#words'),/D natural minor has B♭. D Dorian has B./)
      if (width===1720 && light==='day') await shot('chords')
      await click('#actions button:text-is("B♭ → B")')
      await press('Escape')
      await press('2')
      await press('Escape')
      eq(await text('h1'),'B leans into C.')
      eq(await fit(),y)
      await shot(width+'-'+light+'-major')
      console.log(width+' × '+height+' '+light+' · neck at '+y+' px, ear → hand → name, both endings fit')
    }
  }
  await page.waitForFunction(()=>!!window.capture)
  if(record){
    await page.evaluate(()=>{
      const chunks=[]
      const rec=window.rec=new MediaRecorder(capture.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000})
      window.tape=new Promise(resolve=>{
        rec.ondataavailable=e=>chunks.push(e.data)
        rec.onstop=async()=>resolve(Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer())))
      })
      rec.start()
    })
    await page.waitForTimeout(280)
    for(const key of ['1','b','2']){
      await press(key)
      await page.waitForFunction(()=>document.getElementById('listen').textContent==='Replay',null,{timeout:20000})
      await page.waitForTimeout(500)
    }
    await click('#actions button:text-is("Move to C")')
    await page.waitForFunction(()=>document.getElementById('listen').textContent==='Replay',null,{timeout:12000})
    await page.waitForTimeout(480)
    const bytes=await page.evaluate(()=>{rec.stop();return tape})
    fs.writeFileSync(record,Buffer.from(bytes))
    console.log('Captured '+bytes.length+' bytes · Dm, bass comparison, C, move to C')
  }
  await click('#reset')
  await select('help','place')
  assert.equal(await page.locator('figure').isVisible(),false)
  eq(await page.locator('#neck .change').count(),1)
  await select('help','bare')
  eq(await page.locator('#neck .clay').count(),0)
  await select('help','sound')
  assert.equal(await page.locator('#neck').isVisible(),false)
  await click('#listen')
  await press('2')
  await blind()
  await click('#own')
  await press('Escape')
  await page.waitForTimeout(400)
  eq(await text('#listen'),'Replay')
  await select('help','all')
  await page.setViewportSize({width:1720,height:900})
  await click('#reset')
  await click('[aria-label="String 1 · fret 22"]')
  eq(await text('#where'),'String 1 · fret 22')
  await click('#settings')
  await page.waitForFunction(()=>document.querySelector('#song').length===97)
  await select('key','E')
  await select('mode','phrygianDominant')
  await select('string','3')
  await select('fret','1')
  eq(await text('#pitch'),'G♯')
  await click('form .primary')
  await click('#own')
  await click('#listen')
  await press('1')
  await press('n')
  assert.match(await text('h1'),/G♯ is the major third/)
  await fit()
  await shot('dominant')
  await click('#actions button:text-is("Chords")')
  await fit()
  await click('#actions button:text-is("G → G♯")')
  await press('Escape')
  await click('#settings')
  await select('song',await page.locator('#song option').nth(1).getAttribute('value'))
  const label=await page.locator('#at option:checked').innerText()
  await click('form .primary')
  await click('#listen')
  await press('1')
  await press('n')
  const source=await text('#words')
  assert.ok(source.includes(label.split(' · ').at(-1)) || source.includes('leaves out'))
  await page.evaluate(async()=>{
    const {openSong}=await import('./preview.js')
    const song={sections:[{name:'Only section'}],key:{tonic:'D',scale:'dorian'},
      events:[{name:'E♭',bar:0,section:0},{name:'G/B',bar:0,section:0}]}
    const before=JSON.stringify(song)
    openSong(song,1)
    if(JSON.stringify(song)!==before) throw Error('Wrote to Stage')
  })
  await click('#listen')
  await press('1')
  await press('n')
  assert.match(await text('#words'),/leaves out/)
  assert.match(await text('#plate'),/G\/B/)
  await fit()
  for(const hash of ['hear-degree?level=1','hear-degree?level=2','hear-interval?only=5,6,7','hear-chords?only=maj,min,dom7']){
    await page.goto(url+'#/practice/'+hash)
    await page.waitForFunction(()=>document.querySelector('#listen').textContent==='Listen')
    await click('#listen')
    if(hash.endsWith('level=2')) await press('2')
    await click('[aria-label="String 2 · fret 2"]')
    await press('n')
    await fit()
    await click('#actions button:first-child')
    await press('Escape')
    eq(await text('#error'),'')
  }
  // Real Stage shape, not a saved profile. Opening a study must never move it.
  const stage=await browser.newPage({viewport:{width:1720,height:900}})
  await stage.goto(url.replace('homes/index.html','stage.html?flat&mute'))
  await stage.waitForFunction(()=>window.stage?.song?.events.length)
  const snapshot=()=>stage.evaluate(()=>JSON.stringify([window.stage.state.pos,window.stage.song.events,window.stage.song.key]))
  const before=await snapshot()
  const popup=stage.waitForEvent('popup')
  await stage.evaluate(()=>window.open('/dev/render/face/homes/index.html?stage','_blank'))
  const borrowed=await popup
  await borrowed.waitForFunction(()=>document.querySelector('#song option[value="@open"]'))
  const data=await stage.evaluate(()=>{
    const s=window.stage
    const pos=s.state.pos??0
    return [pos,s.song.events[pos].name]
  })
  await borrowed.click('#settings')
  eq(await borrowed.inputValue('#song'),'@open')
  eq(await borrowed.inputValue('#at'),String(data[0]))
  assert.ok((await borrowed.locator('#at option:checked').innerText()).endsWith(data[1]))
  await borrowed.close()
  eq(await snapshot(),before)
  await stage.close()
  console.log('Live Stage opener · event, key and chart unchanged after borrowing')
  eq(errors,[])
  console.log('Four help settings, guide off, stop, alternate mode, 96-song menu, open chart, four deep links, no page errors')
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']})
  try{await run(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
