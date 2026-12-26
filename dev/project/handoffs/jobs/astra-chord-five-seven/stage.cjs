/* PORT=41762 CHROME=/usr/bin/chromium node dev/project/handoffs/jobs/astra-chord-five-seven/stage.cjs
   SHOT=directory saves six pictures. PLANT=glaze recolours one retained note. */
const assert = require('node:assert/strict')
const { mkdirSync } = require('node:fs')
const { chromium } = require(process.env.PW || 'playwright')
const { PORT=41762, CHROME, SHOT, PLANT } = process.env
const pitches = {3:[2,7,11],5:[2,4,7,9,11],7:[0,2,4,6,7,9,11]}

// Read the pieces passed to the renderer, and the actual client hit coordinates.
function picture() {
  const { state:s, board, M } = stage
  const marks = board.cur.all.filter(n=>n.role!=='rest').map(n=>{
    const {x,y} = board.where(n.s,n.f)
    return {s:n.s,f:n.f,midi:n.midi,x,y,label:n.label,sub:n.sub,
      glaze:n.glaze,hue:n.hue,shape:n.shape,dim:n.dim,solid:n.solid}
  }).sort((a,b)=>a.s-b.s || a.f-b.f)
  return {frame:[s.tonic,s.scale,s.box,M.from,M.to],layer:s.layer,marks}
}

function clock() {
  const t = IntervalBand.transport
  return {running:stage.band.playing(),generation:t.gen,tempo:stage.state.tempo,
    origin:t.startFrame-t.cycle*Math.round(t.arr.length*t.sr)}
}

async function check(browser,width,height) {
  const page = await browser.newPage({viewport:{width,height}, reducedMotion:'reduce'})
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('http://127.0.0.1:'+PORT+'/stage.html?flat&mute&day')
  await page.waitForFunction(() => window.stage?.words && stage.library && stage.catalogue && stage.band.ready())
  await page.evaluate(() => {
    stage.go('play')
    stage.openSong(stage.list.find(s => s.id==='v2:four-chords-g'))
  })
  const key = n => page.locator('#dial [data-k="layer'+n+'"]')
  for(const n of [3,5,7]) assert.equal(await key(n).count(),1,'Four Chords in G needs a '+n+' key')
  async function tap(n) {
    const btn = key(n)
    const r = await btn.boundingBox()
    assert.ok(r && r.width && r.height && r.x>=0 && r.y>=0 &&
      r.x+r.width<=width && r.y+r.height<=height,n+' is in view')
    await btn.click()
    if (PLANT==='glaze' && n===5) await page.evaluate(()=>{
      const g = stage.board.cur.all.find(p=>p.midi%12===7 && p.role!=='rest')
      g.glaze = (g.glaze+1)%3
    })
    const seen = await page.evaluate(picture)
    assert.equal(seen.layer,n)
    assert.equal(await btn.getAttribute('aria-pressed'),'true')
    assert.deepEqual([...new Set(seen.marks.map(x=>x.midi%12))].sort((a,b)=>a-b),pitches[n])
    return seen
  }

  async function cycle(box, live=false) {
    const before = await page.evaluate(picture)
    assert.deepEqual(before.frame.slice(0,3),['G','major',box])
    const timer = live && await page.evaluate(clock)
    if (live) assert.ok(timer.running && Number.isFinite(timer.origin))
    const snapshots = {}
    for(const n of [3,5,7,3]) {
      const seen = await tap(n)
      if (live) assert.deepEqual(await page.evaluate(clock),timer,'clock during layer change')
      assert.deepEqual(seen.frame,before.frame)
      if (snapshots[n]) assert.deepEqual(seen,snapshots[n],'back to the original triad')
      else {
        if (n>3) {
          const common = seen.marks.filter(m=>pitches[n-2].includes(m.midi%12))
          assert.deepEqual(common,snapshots[n-2].marks,'retained frets, coordinates, labels and colours')
        }
        snapshots[n] = seen
        if (SHOT && box===3 && !live) {
          mkdirSync(SHOT,{recursive:true})
          await page.screenshot({path:SHOT+'/layer-'+n+'-'+width+'x'+height+'.png',animations:'disabled'})
        }
      }
    }
    return [3,5,7].map(n=>snapshots[n].marks.length).join('/')
  }

  const last = await page.evaluate(()=>stage.menu.where(stage.state).items.at(-1).set.box)
  assert.ok(last>3)
  for(const box of [3,last,null]) {
    await page.evaluate(({box,last})=>stage.change({box,boxLabels:box===last?'fingers':'notes',labels:'notes'}),{box,last})
    console.log(width+' box '+(box??'whole')+' notes '+await cycle(box))
  }
  for(const id of ['scale','schord','chord','penta','spenta']) {
    const show = await page.evaluate(id=>{
      stage.view(stage.menu.ITEMS.find(i=>i.id===id))
      return stage.state.show
    },id)
    assert.equal(show,id)
    for(const n of [3,5,7]) assert.ok(await key(n).isVisible(),id+' has '+n)
  }
  await page.evaluate(()=>{stage.change({box:3});stage.start()})
  await page.waitForFunction(()=>stage.band.playing() && stage.band.grid()?.beat>=0)
  await cycle(3,true)
  const chord = () => stage.song.events[stage.state.pos].symbol
  const start = await page.evaluate(chord), timer = await page.evaluate(clock)
  const held = await page.evaluate(picture)
  await page.waitForFunction(c=>stage.song.events[stage.state.pos].symbol!==c,start,{timeout:16000})
  const finish = await page.evaluate(chord)
  assert.deepEqual(await page.evaluate(clock),timer,'clock over a change')
  assert.deepEqual(await page.evaluate(picture),held,'same notes over a change')
  await cycle(3,true)
  await page.locator('#dial [data-k=show]').click()
  await page.locator('[data-k=oschord]').click()
  async function following() {
    const {symbol,show,layer,roots} = await page.evaluate(()=>{
      const {song,state:{show,layer,pos},board} = stage
      const roots = [...new Set(board.cur.all.filter(n=>n.role==='root').map(n=>n.name))]
      return {symbol:song.events[pos].symbol,show,layer,roots}
    })
    assert.equal(show,'schord')
    assert.ok(!layer)
    assert.deepEqual(roots,[symbol[0]],'following the current chord root again')
    assert.deepEqual(await page.evaluate(clock),timer,'Show leaves the clock alone')
    return symbol
  }
  const back = await following()
  await page.waitForFunction(c=>stage.song.events[stage.state.pos].symbol!==c,back,{timeout:16000})
  const next = await following()
  await page.evaluate(()=>stage.halt())
  assert.deepEqual(errors,[])
  console.log(width+' all five views, '+start+' to '+finish+', frets and clock steady, Show follows '+back+' to '+next)
  await page.close()
}

;(async () => {
  const browser = await chromium.launch({executablePath:CHROME,args:['--mute-audio','--autoplay-policy=no-user-gesture-required']})
  try {
    for(const [w,h] of [[1720,900],[3440,1440]]) await check(browser,w,h)
  } finally { await browser.close() }
})().catch(e => { console.error(e); process.exitCode=1 })
