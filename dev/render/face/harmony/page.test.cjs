'use strict'
// With serve.mjs running, node harmony/page.test.cjs. The expected print
// and grips below are independent of the generators in studies and music.
const assert=require('node:assert/strict')
const {chromium}=require(process.env.PW||'playwright')
const errors=[]
const url='http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute'
const move=(p,k)=>p.locator('#idea .moves [data-move="'+k+'"]')
const key=(p,k)=>p.locator('#idea [data-k="'+k+'"]')
const button=(p,name)=>p.locator('#idea .leaf').getByRole('button',{name,exact:true})
const hit=(p,i)=>p.locator('#pic [data-index="'+i+'"]')
const route=p=>p.evaluate(()=>[stage.ex.id,stage.ex.o.term])
const open=async(p,w)=>{
  await p.evaluate(w=>stage.open({id:'word',w}),w)
  assert.deepEqual(await route(p),['harmony',w])
  // A word opens on its answer. Guess first is one press away, and the rest of
  // this test starts from there.
  assert.doesNotMatch(await p.innerText('#idea .ask'),/\?$/,'a word opens on its answer')
  await p.click('#idea [data-move=guess]')
}
const read=p=>p.evaluate(()=>{
  const {notes,loose}=stage.board.cur.scene
  const ink=stage.ex.drawn(stage.M.idea).filter(q=>q.t==='text'&&q.id!=='caption')
  return {
    print:ink.map(q=>q.text).join(' '),
    raised:loose.filter(n=>n.solid).map(n=>n.f),
    pieces:loose.map(n=>n.label).join(' '),
    neck:notes.map(n=>[n.s,n.f,n.midi,n.name]),
    names:[...document.querySelectorAll('#pic [data-index]')].map(e=>e.ariaLabel)
  }
})

// Question, revealed chart, alternate, link out and back.
const cases={
  'roman-numerals':['C I Am ? F IV G V','C I Am vi F IV G V','VI','C I A VI F IV G V','nashville','harmony'],
  nashville:['1 C 4 F 5 G 6m ?','1 C 4 F 5 G 6m Am','6−','1 C 4 F 5 G 6− Am','roman-numerals','harmony'],
  'chord-function':['C ? F ? G7 ? C ?','C Home F Away G7 Tension C Home','Stop on V7','C Home F Away G7 Tension','tonic','homes'],
  vamp:['Dm7 ? G7 ? ? ? ? ?','Dm7 i7 G7 IV7 Dm7 i7 G7 IV7','One chord','Dm7 i7 Dm7 i7 Dm7 i7 Dm7 i7','dorian','ruler'],
  ostinato:['Top E G E ? ? ? Bass C ?','Top E G E E G E Bass C A','Bass up','Top E G E E G E Bass A C','ground','harmony'],
  ground:['Top E F D E ? ? ? ? Bass C D G C ? ? ? ?','Top E F D E G F B C Bass C D G C C D G C',
    'Repeat the top','Top E F D E E F D E Bass C D G C C D G C','pedal-point','pedal'],
  'rhythm-changes':['? ? ? ? Am7 C A7 ?','A A B A Am7 C A7 C♯','Second root','A A B A Dm7 F D7 F♯','aaba','form'],
  gospel:['F ? ? ? C/G ?','F F F♯°7 F♯ C/G G','Direct','F F C/G G','passing-chord','moves']
}

async function question(p,w) {
  const q=await read(p)
  assert.equal(q.print,cases[w][0],'answer in the ink')
  assert.match(await p.innerText('#idea .ask'),/\?$/)
  assert.equal(await move(p,'show').innerText(),'Show me')
  assert.deepEqual(q.raised,[0])
  assert.ok(q.names.every(name=>/^Hear (chord \d|pair \d|Top|Bass|Am7|A7)$/.test(name)),'answer in a button name')
  if (!['roman-numerals','chord-function'].includes(w)) assert.match(q.pieces,/\?/,'answer on a piece')
  assert.equal(await p.locator('#idea .told:visible').count(),0)
  assert.equal(await p.locator('#idea .atlas :is(.read,.more,.insong,.atlas-next,.sound-word):visible').count(),0,'answer in atlas')
  assert.ok(await p.locator('#idea .atlas .page-pin').isVisible())
  if (w==='roman-numerals') assert.ok(await p.locator('#idea .atlas .atlas-read').isVisible())
}
async function chart(p,expected) {
  const q=await read(p)
  assert.equal(q.print,expected,'printed chart')
  assert.doesNotMatch(q.pieces,/\?/)
  assert.equal(q.raised.length,1)
  assert.equal(await move(p,'guess').innerText(),'Guess first')
  assert.equal(await p.locator('#idea .atlas > p.read:visible').count(),1)
  for (const [s,f,m] of q.neck) assert.equal([40,45,50,55,59,64][s]+f,m)
}
async function press(p,i,raised,notes,method='click') {
  const target=hit(p,i)
  if (method==='Enter') await target.press('Enter')
  else if (method==='redraw') {
    // Force the same repaint that occurs when the next grip lights up.
    // Replacing the hit rect under a pressed pointer loses the click.
    await target.hover()
    await p.mouse.down()
    const kept=await target.evaluate(node=>{
      const svg=node.parentNode
      stage.ex.draw(stage.M.idea,svg)
      return node===svg.querySelector('[data-index="'+node.dataset.index+'"]')
    })
    await p.mouse.up()
    assert.ok(kept,'changed the button under a pressed pointer')
  } else await target.click()
  await p.waitForFunction(i=>stage.board.cur.scene.loose.some(q=>q.solid&&q.f===i),raised,{timeout:2500})
  const q=await read(p)
  assert.deepEqual(q.raised,[raised],'paper selection')
  assert.deepEqual(q.neck.map(n=>n[2]),notes,'selected grip')
  const report=await p.innerText('#idea .told')
  for (const [,,m,name] of q.neck) assert.ok(report.includes(name+(Math.floor(m/12)-1)),report)
}

async function openings(p) {
  for (const [w,[,first,toggle,other,next,id]] of Object.entries(cases)) {
    await open(p,w)
    await question(p,w)
    await move(p,'show').press('Enter')
    await chart(p,first)
    if (w==='roman-numerals') {
      await p.locator('#idea .atlas .insong').waitFor({state:'visible'})
      assert.ok(await p.locator('#idea .atlas .atlas-next').isVisible())
      assert.ok(await p.locator('#idea .atlas .sound-word').isVisible())
    }
    if (w==='gospel') assert.ok(await key(p,'iwdiminished-seventh').isVisible())
    await button(p,toggle).click()
    await chart(p,other)
    await move(p,'guess').click()
    await question(p,w)
    await move(p,'show').click()
    await chart(p,first)
    await key(p,'iw'+next).click()
    assert.deepEqual(await route(p),[id,next])
    await key(p,'atlas-back').click()
    assert.deepEqual(await route(p),['harmony',w])
  }
  console.log('Eight questions, answers, comparisons, links and returns passed')
}
async function parts(p) {
  await open(p,'gospel')
  await move(p,'show').click()
  const [x,y]=await p.evaluate(()=>{
    const r=document.querySelector('canvas#flat').getBoundingClientRect()
    const q=stage.board.where(0,2)
    return [r.x+q.x,r.y+q.y]
  })
  await p.mouse.click(x,y)
  assert.match(await p.innerText('#idea .told'),/F♯2.*String 6, fret 2/)
  await press(p,1,1,[42,48,51,57])
  await press(p,2,2,[43,48,52,55])
  await open(p,'ground')
  await move(p,'show').click()
  await press(p,6,6,[43,59])
  await hit(p,21).click()
  assert.equal((await read(p)).neck.length,1)
  await hit(p,20).click()
  assert.ok([43,48,50].includes((await read(p)).neck[0][2]))
  await open(p,'rhythm-changes')
  await move(p,'show').click()
  await press(p,12,1,[45,52,55,61],'Enter')
  await press(p,13,0,[45,52,55,60])
  await button(p,'Thirds').click()
  assert.equal((await read(p)).neck.length,1)
  console.log('Fret press, bass walk, isolated parts and AABA keys passed')
}
async function numbers(p) {
  await open(p,'nashville')
  await move(p,'show').click()
  await button(p,'Up a tone').click()
  await chart(p,'1 D 4 G 5 A 6m Bm')
  await press(p,3,3,[47,54,59,62])
  await move(p,'key').click()
  await key(p,'ihDb').click()      // the answer stays open in the new key
  await chart(p,'1 D♭ 4 G♭ 5 A♭ 6m B♭m')
  await move(p,'song').click()
  await chart(p,'6m Em 4 C 1 G 5 D')
  assert.equal(await p.evaluate(()=>stage.state.tonic),'G')
  await open(p,'roman-numerals')
  await move(p,'song').click()
  await chart(p,'Em vi C IV G I D V')
  await press(p,0,0,[52,55,59],'redraw')
  await press(p,1,1,[48,52,55],'redraw')
  await move(p,'neck').click()
  assert.deepEqual(await p.evaluate(()=>[stage.ex?.id,stage.state.tab,stage.state.tonic,
    stage.state.custom,[...new Set(stage.scene.notes.map(n=>n.name))].sort()]),
    [undefined,'neck','G',[0,5,9],['C','E','G']])
  console.log('Transposition, flat key, both number systems on Four Chords in G and neck transfer passed')
}

// Isolate a line even where the two voices cannot fit in one hand.
// Read the scene in the button handler, before the next attack arrives.
async function recover(p) {
  const cases=[
    ['banjo','banjoOpenG','ostinato','top',64,'tone'],
    ['ukulele','ukuleleHighG','vamp','bass',74,'home'],
    ['ukulele','ukuleleHighG','rhythm-changes','mark',61,'colour'],
    ['bass','bassStandard','ground','top',55,'tone']
  ]
  for (const [inst,tuning,w,part,midi,role] of cases) {
    const result=await p.evaluate(({inst,tuning,w,part})=>{
      if (stage.ex) stage.closeIdea()
      stage.change({inst,tuning,hand:'left',capo:0})
      stage.open({id:'word',w})
      const hit=k=>document.querySelector('#idea [data-k="'+k+'"]').click()
      const warning=document.querySelector('#idea .leaf').innerText
      const missing=stage.board.cur.scene.notes.length
      hit('iHear'+part)
      const {notes,loose}=stage.board.cur.scene
      const raised=group=>group.filter(n=>n.solid).map(n=>[n.midi,n.role])
      return {warning,missing,neck:raised(notes),paper:raised(loose)}
    },{inst,tuning,w,part})
    assert.match(result.warning,/No comfortable grip/)
    assert.equal(result.missing,0)
    assert.deepEqual(result.neck,[[midi,role]])
    assert.deepEqual(result.paper,result.neck)
  }
  console.log('Four unavailable grips and their left-handed single parts passed')
}

async function start(b,broken=false) {
  const p=await b.newPage({viewport:{width:1720,height:900},reducedMotion:'reduce'})
  p.on('pageerror',e=>errors.push(e.message))
  if (broken) await p.route('**/harmony/paper.js',async r=>{
    const response=await r.fetch(), source=await response.text()
    const body=source.replace("seen?c.title:'chord '+(i+1)","c.title")
      .replace("b?'B':'A'","b?'A':'B'").replace("b?12:10+i","b?13:10+i")
    await r.fulfill({response,body})
  })
  await p.goto(url)
  await p.waitForFunction(()=>window.stage?.catalogue&&stage.words&&stage.library)
  return p
}
async function main() {
  const browser=await chromium.launch({args:['--mute-audio']})
  try {
    const p=await start(browser)
    await openings(p)
    await parts(p)
    await numbers(p)
    await recover(p)
    await p.close()
    const bad=await start(browser,true)
    await open(bad,'gospel')
    await assert.rejects(question(bad,'gospel'),{code:'ERR_ASSERTION',message:/button name/})
    await open(bad,'rhythm-changes')
    await move(bad,'show').click()
    await assert.rejects(chart(bad,cases['rhythm-changes'][1]),{code:'ERR_ASSERTION',message:/printed chart/})
    assert.equal(await hit(bad,12).count(),0)
    assert.deepEqual(errors,[])
    console.log('Planted accessible answer, reversed form and missing bridge key caught')
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
