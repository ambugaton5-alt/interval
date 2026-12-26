'use strict'
// Start serve.mjs, then node distance/page.test.cjs
const { chromium } = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')
const url='http://127.0.0.1:'+(process.env.PORT || 41760)+'/stage.html?flat&mute'
const errors=[]
const move=(p,k)=>p.locator('#idea .moves [data-move="'+k+'"]')
const key=(p,k)=>p.locator('#idea [data-k="'+k+'"]')
const button=(p,name)=>p.locator('#idea .leaf').getByRole('button',{name,exact:true})
const tick=(p,n)=>p.locator('#pic [data-index="'+n+'"]')
const question=p=>p.innerText('#idea .ask')
const openMidi=[40,45,50,55,59,64]
const pitch=label=>('C D EF G A B'.indexOf(label[0])+12+({'':0,'♯':1,'♭':-1,'𝄪':2,'𝄫':-2})[label.slice(1)])%12

async function start(browser,broken=false) {
  const p=await browser.newPage({viewport:{width:1720,height:900},reducedMotion:'reduce'})
  p.on('pageerror',e=>errors.push(e.message))
  if (broken) {
    // Plant the answer in print, change the top note by a fret and pretend
    // every pair of strings is tuned in fourths. Only this page is affected.
    for (const [file,mutations] of [
      ['paper',[['label=seen?title(q.name)','label=true?title(q.name)'],['midi:lower+stop','midi:lower+stop+1']]],
      ['neck',[['gap = it.midi[t] - it.midi[s]','gap = 5']]]
    ]) await p.route('**/distance/'+file+'.js',async route=>{
      const response=await route.fetch()
      let body=await response.text()
      for (const [before,after] of mutations) {
        assert.ok(body.includes(before),before)
        body=body.replace(before,after)
      }
      await route.fulfill({response,body})
    })
  }
  await p.goto(url)
  await p.waitForFunction(()=>window.stage?.library && stage.catalogue && stage.words)
  return p
}

async function open(p,w) {
  await p.evaluate(w=>stage.open({id:'word',w}),w)
  assert.deepEqual(await p.evaluate(()=>[stage.ex.id,stage.ex.o.term]),['distance',w])
  // A word opens on its answer. Guess first is one press away, and the rest of
  // this test starts from there.
  assert.doesNotMatch(await p.innerText('#idea .ask'),/\?$/,'a word opens on its answer')
  await p.click('#idea [data-move=guess]')
}

// Read both counts from the actual print list and both sounding pitches
// from the pieces. No interval, layout or fingering helpers in the oracle.
async function read(p) {
  return p.evaluate(()=>{
    const {notes,loose}=stage.board.cur.scene
    const ink=stage.ex.drawn(stage.M.idea)
    const print=Object.fromEntries(ink.filter(d=>d.t==='text').map(d=>[d.id,d.text]))
    const row=prefix=>ink.filter(d=>d.id?.startsWith(prefix)&&/^\d+$/.test(d.id.slice(prefix.length))).map(d=>d.text)
    return {
      print, letters:row('letter'), counts:row('step'),
      notes:loose.map(q=>[q.f,q.label,q.midi]),
      neck:notes.map(q=>[q.s,q.f,q.midi,q.name,q.solid])
    }
  })
}

async function asking(p,first='C') {
  assert.match(await question(p),/\?$/)
  assert.equal(await move(p,'show').innerText(),'Show me')
  assert.equal(await p.locator('#idea .atlas p.read:visible').count(),0,'the definition gives it away')
  assert.equal(await key(p,'iturn').count(),0)
  const {print,letters,counts,notes}=await read(p)
  assert.equal(print.name,'From '+first+' up to …','early answer')
  assert.deepEqual(letters,[])
  assert.deepEqual(counts,['0'])
  assert.deepEqual(notes.map(n=>n[1]),[first,'?'])
}

async function check(p,name,staff,steps,sums) {
  const {print,letters,counts,notes,neck}=await read(p)
  const expected=staff.split(' '), first=expected[0], last=expected.at(-1)
  assert.equal(print.name,name,'printed name')
  assert.deepEqual(letters,expected,'count letters')
  assert.deepEqual(counts.slice(0,steps+1),Array.from({length:steps+1},(_,i)=>String(i)),'count half steps')
  assert.deepEqual([print.letters,print.steps],sums || [expected.length+' letters',steps+' half steps'])
  const low=notes[0][2]
  assert.equal(low%12,pitch(first))
  assert.deepEqual(notes,[[0,first,low],[1,last,low+steps]],'piece pitches')
  assert.equal((low+steps)%12,pitch(last))
  for (const [s,f,m] of neck) assert.equal(openMidi[s]+f,m,'fret pitch')
  const solid=neck.filter(q=>q[4]).sort((a,b)=>a[2]-b[2])
  assert.deepEqual(solid.map(q=>q.slice(2,4)),[[low,first],[low+steps,last]],'active neck pitches')
  return {low,neck}
}

async function drag(p,a,b) {
  const center=async i=>{
    const {x,y,width,height}=await tick(p,i).boundingBox()
    return [x+width/2,y+height/2]
  }
  const from=await center(a), to=await center(b)
  await p.mouse.move(...from)
  await p.mouse.down()
  await p.mouse.move(...to,{steps:7})
  try {
    // Before pointerup. A plain click on release must not pass as a drag.
    const {notes}=await read(p)
    assert.equal(notes[1][2]-notes[0][2],b,'follow the pointer')
  } finally { await p.mouse.up() }
}

const fifth=p=>check(p,'Augmented fifth','C D E F G♯',8)
async function counts(p) {
  await open(p,'interval-quality')
  await asking(p)
  await move(p,'hear').click()
  assert.equal(await move(p,'hear').innerText(),'Stop')
  await move(p,'hear').click()
  await asking(p)
  await move(p,'show').press('Enter')
  const before=await fifth(p)
  await button(p,'A♭').click()
  const after=await check(p,'Minor sixth','C D E F G A♭',8)
  assert.deepEqual(before.neck.map(n=>n.slice(0,3)),after.neck.map(n=>n.slice(0,3)),'same frets')
  await drag(p,8,9)
  await check(p,'Major sixth','C D E F G A',9)
  await key(p,'iturn').click()
  await check(p,'Minor third','A B C',3,['6 + 3 = 9 letters','9 + 3 = 12 half steps'])
  await move(p,'guess').click()
  await asking(p)
  await move(p,'key').click()
  assert.equal(await p.locator('#idea .homes button').count(),12)
  await key(p,'ihFs').click()      // a question stays a question in the new key
  await asking(p,'F♯')
  await move(p,'show').click()
  await check(p,'Augmented fifth','F♯ G♯ A♯ B C𝄪',8)
  await p.keyboard.press('k')
  await key(p,'ihC').click()
  await move(p,'guess').click()      // the answer stays open in the new key
  await move(p,'show').click()
  await fifth(p)
  await open(p,'compound-interval')
  await move(p,'show').click()
  await check(p,'Major tenth','C D E F G A B C D E',16)
  await key(p,'iturn').press('Enter')
  await check(p,'Minor sixth','E F♯ G♯ A B C',8,['3 + 6 = 9 letters','4 + 8 = 12 half steps'])
  console.log('Question, hear, reveal, same fret, drag, turn, key and compound passed')
}

async function shape(p) {
  await open(p,'perfect-fifth')
  await move(p,'show').click()
  await key(p,'ishape').click()
}
async function strings(p,n) {
  await key(p,'iStrings'+n).click()
  const {neck}=await read(p)
  // At fret five, D and G strings give G to D with a two-fret reach.
  // G and B strings give C to G only with a three-fret reach.
  const active=neck.filter(q=>q[4]).map(q=>q.slice(0,3)).sort((a,b)=>a[0]-b[0])
  assert.deepEqual(active,n===4?[[2,5,55],[3,7,62]]:[[3,5,60],[4,8,67]],'string shift')
  const pairs=[[0,5,45],[1,7,52],[1,5,50],[2,7,57],[2,5,55],[3,7,62],[3,5,60],[4,8,67],[4,5,64],[5,7,71]]
  const order=(a,b)=>a[0]-b[0] || a[1]-b[1]
  assert.deepEqual(neck.map(q=>q.slice(0,3)).sort(order),pairs.sort(order),'all five fifths')
  await check(p,'Perfect fifth',n===4?'G A B C D':'C D E F G',7,
    ['Strings '+n+' and '+(n-1),(n===4?'5 + 2':'4 + 3')+' = 7 half steps'])
}

async function highG(p) {
  // String 3 provides the lower pitch for *two* pairs. Each direction
  // must have a distinct selector, and only the chosen pair may be solid.
  await p.evaluate(()=>{
    stage.closeIdea()
    stage.change({inst:'ukulele',tuning:'ukuleleHighG'})
  })
  await shape(p)
  const open=[67,60,64,69]
  for (const [index,start,end,shift] of [[4,1,0,0],[3,1,2,3],[2,2,3,2],[4,1,0,0]]) {
    const pick=key(p,'iStrings'+index)
    assert.equal(await pick.count(),1)
    await pick.click()
    assert.equal(await pick.getAttribute('aria-pressed'),'true')
    const {neck,notes}=await read(p)
    assert.equal(neck.length,6)
    const active=neck.filter(q=>q[4]).sort((a,b)=>a[2]-b[2])
    assert.deepEqual(active.map(q=>q[0]),[start,end])
    assert.equal(active[1][1]-active[0][1],shift)
    assert.equal(active[1][2]-active[0][2],7)
    assert.deepEqual(active.map(q=>q[2]),notes.map(q=>q[2]))
    for (const [s,f,m] of neck) assert.equal(open[s]+f,m)
  }
  await p.evaluate(()=>{
    stage.closeIdea()
    stage.change({inst:'guitar',tuning:'standard'})
  })
  console.log('Three distinct pairs on re-entrant high G ukulele passed')
}

async function song(p) {
  await open(p,'interval')
  await move(p,'song').click()
  assert.equal((await check(p,'Perfect fifth','E F♯ G♯ A B',7)).low,40)
  await key(p,'iturn').click()
  assert.equal((await check(p,'Perfect fourth','B C♯ D♯ E',5,['5 + 4 = 9 letters','7 + 5 = 12 half steps'])).low,47)
  assert.match(await question(p),/perfect fifth.*perfect fourth/)
  await key(p,'iturn').click()
  assert.equal((await check(p,'Perfect fifth','E F♯ G♯ A B',7)).low,40)
  await p.locator('#idea [aria-label=Song]').getByRole('button',{name:'C',exact:true}).click()
  assert.equal((await check(p,'Major third','C D E',4)).low,48)
  await move(p,'neck').click()
  assert.deepEqual(await p.evaluate(()=>[stage.ex?.id,stage.state.tab,stage.state.tonic,stage.state.custom,
    [...new Set(stage.scene.notes.map(n=>n.name))].sort()]),[undefined,'neck','G',[5,9],['C','E']])
  console.log('Two chords in Four Chords in G and transfer to the neck passed')
}

async function links(p) {
  await open(p,'perfect-fifth')
  await move(p,'show').click()
  for (const [w,id] of Object.entries({octave:'places','perfect-fourth':'fourths',tritone:'moves','b-string-shift':'seam'})) {
    await key(p,'iw'+w).click()
    assert.deepEqual(await p.evaluate(()=>[stage.ex.id,stage.ex.o.term]),[id,w])
    await key(p,'atlas-back').click()
    assert.equal(await p.evaluate(()=>stage.ex.o.term),'perfect-fifth')
    if (await move(p,'show').count()) await move(p,'show').click()
  }
  await key(p,'iear').click()
  await p.waitForFunction(()=>stage.ex?.q?.kind==='interval')
  assert.equal(await p.evaluate(()=>stage.ex.id),'homes')
  assert.equal(await p.innerText('#idea h1'),'How far apart?')
  console.log('Four round trips and By ear passed')
}

async function main() {
  const browser=await chromium.launch({args:['--mute-audio']})
  try {
    const p=await start(browser)
    await counts(p)
    await shape(p)
    await strings(p,4)
    await strings(p,3)
    await strings(p,4)
    console.log('Moving a fifth across strings 4, 3 and 2 passed')
    await highG(p)
    await song(p)
    await links(p)
    await p.close()
    const broken=await start(browser,true)
    await open(broken,'interval-quality')
    await assert.rejects(asking(broken),{code:'ERR_ASSERTION',message:/early answer/})
    await move(broken,'show').click()
    await assert.rejects(fifth(broken),{code:'ERR_ASSERTION',message:/piece pitches/})
    await shape(broken)
    await assert.rejects(strings(broken,3),{code:'ERR_ASSERTION',message:/string shift/})
    assert.deepEqual(errors,[])
    console.log('Early answer, mistuned note and missing B-string shift caught')
  } finally { await browser.close() }
}
main().catch(e=>{console.error(e); process.exitCode=1})
