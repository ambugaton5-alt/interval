'use strict'
// With serve.mjs running, node pitch/page.test.cjs. Fresh browser storage,
// real presses and independent scores read back from the ink and pieces.
const assert = require('node:assert/strict')
const {chromium} = require(process.env.PW||'playwright')
const url='http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute'
const errors=[]
const move=(p,k)=>p.locator('#idea .moves [data-move='+k+']')
const key=(p,k)=>p.locator('#idea [data-k="'+k+'"]')
const button=(p,name)=>p.locator('#idea .leaf').getByRole('button',{name,exact:true})
const tick=(p,i)=>p.locator('#pic [data-index="'+i+'"]')
const pitch=n=>12*(1+Number(n.at(-1)))+'C D EF G A B'.indexOf(n[0])
  + ({'':0,'♭':-1,'♯':1,'𝄪':2,'𝄫':-2})[n.slice(1,-1)]

async function start(browser,broken=false) {
  const p=await browser.newPage({viewport:{width:1720,height:900},reducedMotion:'reduce'})
  p.on('pageerror',e=>errors.push(e.message))
  if (broken) await p.route('**/pitch/paper.js', async route=>{
    const response=await route.fetch()
    let body=await response.text()
    for (const [before,after] of [
      ["hide?'?':p.name","p.name"],
      ["'♮':''","'':''"],
      ['duration*hz(p.midi)','duration*hz(A.midi)']
    ]) {
      assert.ok(body.includes(before),before)
      body=body.replace(before,after)
    }
    await route.fulfill({response,body})
  })
  await p.goto(url)
  await p.waitForFunction(()=>window.stage?.catalogue && stage.words && stage.library)
  return p
}

async function read(p) {
  return p.evaluate(()=>{
    const {notes,loose}=stage.board.cur.scene
    const ink=stage.ex.drawn(stage.M.idea)
    const print=Object.fromEntries(ink.filter(q=>q.t==='text').map(q=>[q.id,q.text]))
    const waves=ink.filter(q=>q.id?.startsWith('wave')).map(q=>q.at.map(([,y])=>y-q.at[0][1]))
    return {
      print, waves, gaps:ink.filter(q=>/^gap\d+$/.test(q.id)).map(q=>q.id),
      strings:ink.filter(q=>/^string\d+$/.test(q.id)).map(q=>q.at.map(([x])=>x)),
      pieces:loose.map(q=>[q.f,q.label,q.midi]),
      neck:notes.map(q=>[q.s,q.f,q.midi,q.name]),
      raised:loose.filter(q=>q.solid).map(q=>q.f),
      hits:[...document.querySelectorAll('#pic [data-index]')].map(q=>[Number(q.dataset.index),q.ariaLabel])
    }
  })
}
async function open(p,word) {
  await p.evaluate(w=>stage.open({id:'word',w}),word)
  assert.deepEqual(await p.evaluate(()=>[stage.ex.id,stage.ex.o.term]),['pitch',word])
  // A word opens on its answer. Guess first is one press away, and the rest of
  // this test starts from there.
  assert.doesNotMatch(await p.innerText('#idea .ask'),/\?$/,'a word opens on its answer')
  await p.click('#idea [data-move=guess]')
}
async function ask(p) {
  assert.match(await p.innerText('#idea .ask'),/\?$/)
  assert.equal(await move(p,'show').innerText(),'Show me')
  assert.ok((await read(p)).neck.length<=3,'a hidden note gave away a fret')
  assert.equal(await p.locator('#idea .atlas p.read:visible').count(),0,'the definition gives it away')
  const {pieces,waves,print}=await read(p)
  assert.equal(waves.length,0)
  assert.ok(pieces.some(q=>q[1]==='?')||print.heading==='One octave','answer given away')
}
async function reveal(p,w) {
  await open(p,w)
  await ask(p)
  await move(p,'show').press('Enter')
  assert.equal(await move(p,'guess').innerText(),'Guess first')
}
async function score(p,notes) {
  const info=await read(p)
  const names=notes.split(' ')
  const expected=names.map((n,i)=>[i,n.slice(0,-1),pitch(n)])
  assert.deepEqual(info.pieces,expected,'paper notes')
  assert.deepEqual(info.hits.filter(([n])=>n<20),names.map((n,i)=>[i,'Hear '+n]))
  assert.equal(info.raised.length,1)
  for (const [s,f,m] of info.neck) assert.equal([40,45,50,55,59,64][s]+f,m,'fret pitch')
  return info
}
async function fret(p,s,f) {
  const [x,y]=await p.evaluate(([s,f])=>{
    const r=document.querySelector('canvas#flat').getBoundingClientRect()
    const point=stage.board.where(s,f)
    return [r.x+point.x,r.y+point.y]
  },[s,f])
  await p.mouse.click(x,y)
}

async function names(p) {
  await open(p,'note-name')
  await ask(p)
  await move(p,'hear').click()
  assert.equal(await move(p,'hear').innerText(),'Stop')
  await move(p,'hear').click()
  await ask(p)
  await move(p,'show').click()
  const c=await score(p,'C4 D4 E4 F4 G4 A4 B4 C5')
  assert.deepEqual(c.gaps,['gap3','gap7'])
  await tick(p,5).click()
  assert.deepEqual((await read(p)).raised,[5])
  await move(p,'guess').click()
  await ask(p)
  await move(p,'key').click()
  assert.equal(await p.locator('#idea .homes button').count(),12)
  await key(p,'ihFs').click()      // a question stays a question in the new key
  await ask(p)
  await move(p,'show').click()
  await score(p,'F♯4 G♯4 A♯4 B4 C♯5 D♯5 E♯5 F♯5')
  await p.keyboard.press('k')
  await key(p,'ihC').click()
  await move(p,'guess').click()      // the answer stays open in the new key
  await move(p,'show').click()
  await score(p,'C4 D4 E4 F4 G4 A4 B4 C5')
  await reveal(p,'chromatic')
  await score(p,'C4 C♯4 D4 D♯4 E4 F4 F♯4 G4 G♯4 A4 A♯4 B4 C5')
  await button(p,'Down').click()
  await score(p,'C5 B4 B♭4 A4 A♭4 G4 G♭4 F4 E4 E♭4 D4 D♭4 C4')
  await button(p,'Up').click()
  await score(p,'C4 C♯4 D4 D♯4 E4 F4 F♯4 G4 G♯4 A4 A♯4 B4 C5')
  console.log('Question, hearing, key, one-fret gaps and both chromatic directions passed')
}

async function natural(p) {
  const {print}=await score(p,'F♯4 F4')
  assert.equal(print.letter1,'F♮','missing natural')
}
async function spellings(p) {
  await reveal(p,'sharp')
  const up=await score(p,'F4 F♯4')
  assert.deepEqual([up.print.fret0,up.print.fret1],['Fret 1','Fret 2'])
  await reveal(p,'flat')
  await score(p,'B3 B♭3')
  await reveal(p,'natural')
  await natural(p)
  // Where next contains the accidental itself as well as a line of advice.
  const next=p.locator('#idea .atlas-next .route')
  assert.deepEqual(await next.evaluateAll(rows=>rows.flatMap(row=>
    [...row.querySelectorAll('.sign')].map(sign=>[sign.innerText,row.innerText.includes('\n')])
  )),[['♯',false],['♭',false]],'accidentals belong beside their names')
  assert.equal(await next.locator('.q').first().evaluate(q=>getComputedStyle(q).display),'block')
  await button(p,'After ♭').click()
  const after=await score(p,'B♭3 B3')
  assert.equal(after.print.letter1,'B♮')
  await button(p,'After ♯').click()
  await natural(p)
  await reveal(p,'accidental')
  const {print}=await score(p,'F♯4 F♯4 F4')
  assert.deepEqual([print.sign0,print.sign1,print.sign2],['F♯','F','F'])
  assert.deepEqual([print.heard0,print.heard1,print.heard2],['F♯','F♯','F'])
  await button(p,'Lower').click()
  await score(p,'B♭3 B♭3 B3')
  await move(p,'key').click()
  await key(p,'ihDb').click()
  await move(p,'guess').click()      // the answer stays open in the new key
  await move(p,'show').click()
  await button(p,'Raise').click()
  const cancel=await score(p,'G4 G4 G♭4')
  assert.equal(cancel.print.sign0,'G♮')
  await move(p,'key').click()
  await key(p,'ihC').click()
  await move(p,'guess').click()      // the answer stays open in the new key
  await move(p,'show').click()
  await score(p,'F♯4 F♯4 F4')
  await reveal(p,'enharmonic')
  const same=await score(p,'F♯4 G♭4')
  assert.deepEqual([same.print.key0,same.print.key1],['G major','D♭ major'])
  assert.equal(same.print.fret0,same.print.fret1)
  console.log('Sharps, flats, two naturals, bar line and same-fret spellings passed')
}

async function heights(p) {
  await reveal(p,'octave-number')
  await score(p,'E2 E3 E4')
  await tick(p,22).click()
  assert.deepEqual((await read(p)).raised,[2],'last octave heading')
  await button(p,'Across C').click()
  const {print}=await score(p,'B3 C4 D4')
  assert.deepEqual([print.oct0,print.oct1,print.oct2],['B3','C4','D4'])
  assert.deepEqual([print.gap1,print.gap2],['+1','+2'])
  await button(p,'Octaves').click()
  await score(p,'E2 E3 E4')
  await reveal(p,'register')
  const chord='E2 B2 G3 E3 B3 G4'
  const r=await score(p,chord)
  assert.deepEqual(r.neck.map(q=>q[2]).sort((a,b)=>a-b),[40,47,52,55,59,67])
  await button(p,'Lower chord').click()
  assert.deepEqual((await read(p)).raised,[2])
  await tick(p,21).click()
  assert.deepEqual((await read(p)).raised,[5])
  await tick(p,4).press('Enter')
  assert.deepEqual((await read(p)).raised,[4])
  await fret(p,5,3)
  assert.match(await p.innerText('#idea .told'),/G4.*392 Hz.*String 1, fret 3/)
  await fret(p,4,3)
  assert.match(await p.innerText('#idea .told'),/D4.*293.66 Hz.*String 2, fret 3/)
  await score(p,chord)
  console.log('Octave boundary, both registers and individual voices passed')
}

async function frequency(p,notes='A3 A4',labels=['220 Hz','440 Hz']) {
  const {print,waves}=await score(p,notes)
  assert.deepEqual([print.hz0,print.hz1],labels)
  // Count positive and negative half waves in the actual ink coordinates.
  const runs=waves.map(w=>{
    const signs=w.filter(y=>Math.abs(y)>1e-6).map(Math.sign)
    return signs.filter((v,i)=>v!==signs[i-1]).length
  })
  assert.deepEqual(runs,[4,8],'cycle counts')
}
async function tone(p) {
  await open(p,'frequency')
  const lengths=await read(p)
  const [a,b]=lengths.strings.map(([x,y])=>y-x)
  assert.ok(Math.abs(a-2*b)<1e-6)
  assert.deepEqual([lengths.print.hz0,lengths.print.hz1],['220 Hz','? Hz'])
  await reveal(p,'frequency')
  await frequency(p)
  await button(p,'String').click()
  assert.deepEqual((await read(p)).strings,lengths.strings)
  await button(p,'Wave').click()
  await frequency(p)
  await fret(p,4,1)
  await frequency(p,'C4 C5',['261.63 Hz','523.25 Hz'])
  await fret(p,5,20)
  await frequency(p,'C6 C7',['1046.5 Hz','2093 Hz'])
  assert.deepEqual((await read(p)).neck,[[5,20,84,'C']])
  assert.match(await p.innerText('#idea'),/Outside this neck’s range for C7/)

  await button(p,'Reset example').click()
  await frequency(p)
  await open(p,'timbre')
  const plucks=(await read(p)).strings
  assert.deepEqual(plucks.map(([a,b,c])=>Math.round(100*(c-b)/(c-a))),[33,8])
  await reveal(p,'timbre')
  const {print,waves}=await score(p,'A4 A4')
  assert.deepEqual([print.side0,print.side1,print.hz0,print.hz1],['Neck','Bridge','440 Hz','440 Hz'])
  assert.notDeepEqual(waves[0],waves[1])
  await button(p,'String').click()
  assert.deepEqual((await read(p)).strings,plucks)
  await button(p,'Wave').click()
  assert.deepEqual((await read(p)).waves,waves)
  // A translated copy of the very same curve must fail, even if the
  // two origins introduce tiny floating-point differences.
  const scaled=waves.map(w=>w.map(y=>y/Math.max(...w)))
  assert.ok(scaled[0].some((y,i)=>Math.abs(y-scaled[1][i])>.1))
  await tick(p,22).click()
  assert.deepEqual((await read(p)).raised,[0])
  await tick(p,23).click()
  assert.deepEqual((await read(p)).raised,[1])
  await fret(p,2,2)
  const second=await score(p,'E3 E3')
  assert.deepEqual([second.print.hz0,second.print.hz1],['164.81 Hz','164.81 Hz'])
  assert.deepEqual(second.neck,[[2,2,52,'E']])
  await button(p,'Reset example').click()
  await score(p,'A4 A4')
  console.log('Physical fret, two and four cycles, same-pitch timbres and reset passed')
}

async function links(p) {
  for (const [w,next,id] of [
    ['frequency','pitch','places'],['octave-number','octave','places'],
    ['enharmonic','interval-quality','distance'],['timbre','overtone','overtones'],
    ['register','voicing','chord'],['natural','accidental','pitch']
  ]) {
    await reveal(p,w)
    await key(p,'iw'+next).click()
    assert.deepEqual(await p.evaluate(()=>[stage.ex.id,stage.ex.o.term]),[id,next])
    await key(p,'atlas-back').click()
    assert.deepEqual(await p.evaluate(()=>[stage.ex.id,stage.ex.o.term]),['pitch',w])
  }
  console.log('Six links and return to each pitch study passed')
}
async function song(p) {
  for (const [word,expected] of [['enharmonic','A♯2 B♭2'],['flat','B2 B♭2'],['accidental','G♯3 G♯3 G3']]) {
    await open(p,word)
    await move(p,'song').click()
    const {neck}=await score(p,expected)
    assert.equal(neck.length,word==='enharmonic'?1:2)
  }
  await open(p,'note-name')
  await move(p,'song').click()
  await score(p,'E2 B2 E3 G3 B3 E4')
  assert.equal(await p.evaluate(()=>stage.state.tonic),'G')
  await p.locator('#idea [aria-label=Song]').getByRole('button',{name:'C',exact:true}).click()
  await score(p,'C3 E3 G3 C4 E4')
  await move(p,'neck').click()
  const neck=await p.evaluate(()=>[stage.ex?.id,stage.state.tab,stage.state.tonic,stage.state.custom,
    [...new Set(stage.scene.notes.map(n=>n.name))].sort()])
  assert.deepEqual(neck,[undefined,'neck','G',[0,5,9],['C','E','G']])
  console.log('Four Chords in G, Em, C and On the neck passed')
}

async function main() {
  const browser=await chromium.launch({args:['--mute-audio']})
  try {
    const p=await start(browser)
    await names(p)
    await spellings(p)
    await heights(p)
    await tone(p)
    await links(p)
    await song(p)
    await p.close()
    const broken=await start(browser,true)
    await open(broken,'natural')
    await assert.rejects(ask(broken),{code:'ERR_ASSERTION',message:/answer given away/})
    await move(broken,'show').click()
    await assert.rejects(natural(broken),{code:'ERR_ASSERTION',message:/missing natural/})
    await open(broken,'frequency')
    await move(broken,'show').click()
    await assert.rejects(frequency(broken),{code:'ERR_ASSERTION',message:/cycle counts/})
    await broken.close()
    assert.deepEqual(errors,[])
    console.log('Hidden answer leak, missing natural and wrong wave faults caught')
  } finally { await browser.close() }
}
main().catch(e=>{console.error(e); process.exitCode=1})
