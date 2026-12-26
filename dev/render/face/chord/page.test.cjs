'use strict'
// With serve.mjs running, use the real page, shared controls and pointer
// targets. The expected scores below use scientific pitch notation.
const { chromium } = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&mute'
const errors = []
const move = (p,k) => p.locator('#idea .moves [data-move='+k+']')
const key = (p,k) => p.locator('#idea [data-k="'+k+'"]')
const button = (p,name) => p.locator('#idea .leaf').getByRole('button',{name,exact:true})
const text = p => p.innerText('#idea .ask')
const pitch = label => {
  const [,letter,mark,octave] = /^([A-G])([♯♭]?)(\d)$/.exec(label)
  return 12*(1+Number(octave))+'C D EF G A B'.indexOf(letter)+Number(mark==='♯')-Number(mark==='♭')
}

async function start(browser, broken=false) {
  const p=await browser.newPage({viewport:{width:1720,height:900}, reducedMotion:'reduce'})
  p.on('pageerror',e=>errors.push(e.message))
  if (broken) {
    // Make turning a chord send the bass the wrong way. Give away the
    // second name in print while its accessible heading stays concealed.
    for (const [file,src,replacement] of [
      ['edit','turn:12','turn:-12'],
      ['paper',"type('name'+c.slot,X,.075,heading","type('name'+c.slot,X,.075,c.read.name"]
    ]) await p.route('**/chord/'+file+'.js',async route=>{
      const response=await route.fetch(), original=await response.text()
      const body=original.replace(src,replacement)
      assert.notEqual(body,original)
      await route.fulfill({response,body})
    })
  }
  await p.goto(url)
  await p.waitForFunction(()=>window.stage?.library && stage.catalogue && stage.words)
  return p
}

async function open(p,term) {
  await p.evaluate(w=>stage.open({id:'word',w}),term)
  assert.deepEqual(await p.evaluate(()=>[stage.ex.id,stage.ex.o.term]),['chord',term])
  // A word opens on its answer. Guess first is one press away, and the rest of
  // this test starts from there.
  assert.doesNotMatch(await p.innerText('#idea .ask'),/\?$/,'a word opens on its answer')
  await p.click('#idea [data-move=guess]')
}
async function check(p,name,notes,side=1,hidden=false) {
  const info=await p.evaluate(side=>{
    const {notes,loose}=stage.board.cur.scene
    const ink=stage.ex.drawn(stage.M.idea)
    const label=id=>ink.find(d=>d.id===id)?.text
    const mask=loose.filter(q=>Math.floor(q.f/10)===side)
    return { name:label('name'+side), headings:document.querySelector('#pic [data-index="'+(20+side)+'"]').ariaLabel,
      notes:mask.map(q=>q.midi), labels:mask.map(q=>q.label), print:mask.map(q=>label('note'+q.f)),
      neck:notes.map(q=>[q.s,q.f,q.midi,q.name]) }
  },side)
  const names=notes.split(' '), midi=names.map(pitch)
  assert.deepEqual(info.notes,midi,'wrong pitches')
  assert.equal(info.name,name,'printed heading')
  assert.equal(info.headings,'Hear '+name)
  assert.deepEqual(info.labels,names.map(n=>hidden?'?':n.slice(0,-1)))
  assert.deepEqual(info.print,names.map(n=>hidden?undefined:n))
  if (side===1&&!hidden) {
    assert.deepEqual(info.neck.map(q=>q[2]),midi,'wrong pitches on the neck')
    for (const [i,[s,f,n,label]] of info.neck.entries()) {
      assert.equal([40,45,50,55,59,64][s]+f,n)
      assert.equal(label,names[i].slice(0,-1))
    }
  }
}
async function asking(p) {
  assert.match(await text(p),/\?$/)
  assert.equal(await p.locator('#idea [aria-label=Add]').count(),0)
  assert.equal(await p.locator('#idea .atlas p.read:visible').count(),0,'the definition gives it away')
  assert.equal(await move(p,'show').innerText(),'Show me')
}
const triad=p=>check(p,'C','C3 E3 G3')
const concealed=p=>check(p,'What do you hear?','C3 E3 G3',1,true)
const inversion=p=>check(p,'C/E','E3 G3 C4')
async function major(p) {
  await open(p,'major-chord')
  await asking(p)
  await check(p,'C5','C3 G3',0)
  await concealed(p)
  await move(p,'hear').click()
  assert.equal(await move(p,'hear').innerText(),'Stop')
  await move(p,'hear').click()
  await p.locator('#pic [aria-label="Hear C5"]').click()
  assert.equal(await move(p,'hear').innerText(),'Stop')
  await move(p,'hear').click()
  await asking(p)
  await move(p,'show').press('Enter')
  assert.equal(await p.locator('#idea .atlas > p.read').isVisible(),true)
  await triad(p)
  await move(p,'guess').click()
  await asking(p)
  await concealed(p)
  await move(p,'show').click()
  await move(p,'key').click()
  assert.equal(await p.locator('#idea .homes button').count(),12)
  await key(p,'ihFs').click()
  await move(p,'guess').click()      // the answer stays open in the new key
  await asking(p)
  assert.match(await text(p),/F♯ and C♯/)
  await move(p,'show').click()
  await check(p,'F♯','F♯3 A♯3 C♯4')
  await p.keyboard.press('k')
  await key(p,'ihC').click()
  await move(p,'guess').click()      // the answer stays open in the new key
  await move(p,'show').click()
  await triad(p)
  await p.locator('#pic [aria-label="Second chord, G3"]').click()
  assert.equal(await key(p,'ieditdrop').innerText(),'Drop G')
  await p.locator('#pic [aria-label="Second chord, E3"]').press('Enter')
  await key(p,'ieditdown').click()
  await check(p,'Cm','C3 E♭3 G3')
  await key(p,'ieditup').click()
  await triad(p)
  await p.locator('#idea [aria-label=Add]').getByRole('button',{name:'7',exact:true}).click()
  await check(p,'Cmaj7','C3 E3 G3 B3')
  await button(p,'Drop 2').click()
  await check(p,'Cmaj7/G','G2 C3 E3 B3')
  await button(p,'Reset example').click()
  await key(p,'iAdd11').click()
  await button(p,'Drop B').click()
  await triad(p)
  await button(p,'Turn over').click()
  await inversion(p)
  await button(p,'Reset example').click()
  await button(p,'Spread').click()
  await check(p,'C','C3 G3 E4')
  await button(p,'Reset example').click()
  // The B string three frets above open sounds D4. Click the canvas,
  // bypassing neither the stage hit test nor its pointer dispatch.
  const pt=await p.evaluate(()=>{
    const r=document.querySelector('canvas#flat').getBoundingClientRect()
    const {x,y}=stage.board.where(4,3)
    return [r.x+x,r.y+y]
  })
  await p.mouse.click(...pt)
  await check(p,'Cadd9','C3 E3 G3 D4')
  const columns=()=>p.evaluate(()=>new Set(stage.board.cur.scene.loose.filter(n=>n.f>=10).map(n=>n.p[0])).size)
  assert.equal(await columns(),1)
  await button(p,'Pick in turn').click()
  assert.equal(await columns(),4)
  await check(p,'Cadd9','C3 E3 G3 D4')
  await button(p,'Strike together').click()
  assert.equal(await columns(),1)
  await check(p,'Cadd9','C3 E3 G3 D4')
  console.log('Question, hearing, reveal, key, paper, edits, fret and attack passed')
}
async function comparisons(p) {
  await open(p,'power-chord')
  await move(p,'show').click()
  await check(p,'C5/G','G2 C3')
  for (const mode of ['High gain','Clean']) {
    await button(p,mode).click()
    assert.equal(await button(p,mode).getAttribute('aria-pressed'),'true')
    await check(p,'C5','C3 G3',0)
    await triad(p)
    assert.match(await text(p),mode==='Clean'?/clean sound/:/high gain/)
  }
  await open(p,'shell-voicing')
  await move(p,'show').click()
  await check(p,'G7','G2 F3 B3')
  await button(p,'Leave the root to the bass').click()
  await check(p,'Dyad','F3 B3')
  assert.match(await text(p),/G7.*D♭7/)
  for (const word of ['minor-chord','chord-quality','dominant-seventh','sus-chord','diminished-chord','augmented-chord']) {
    await key(p,'iw'+word).click()
    assert.deepEqual(await p.evaluate(()=>[stage.ex.id,stage.ex.o.term]),['moves',word])
    await key(p,'atlas-back').click()
    assert.equal(await p.evaluate(()=>stage.ex?.o.term),'shell-voicing')
    if (await move(p,'show').count()) await move(p,'show').click()
  }
  console.log('Power, shell and six round trips to One chord to the next passed')
}
async function song(p) {
  await open(p,'major-chord')
  await move(p,'key').click()
  await key(p,'ihFs').click()
  await move(p,'song').click()
  await check(p,'Em','E2 B2 E3 G3 B3 E4')
  await p.locator('#idea [aria-label=Song]').getByRole('button',{name:'D',exact:true}).click()
  await check(p,'D','D3 A3 D4 F♯4')
  assert.equal(await p.evaluate(()=>stage.state.tonic),'G','home of Four Chords in G')
  await move(p,'neck').click()
  const [id,tab,tonic,custom,names]=await p.evaluate(()=>[stage.ex?.id,stage.state.tab,
    stage.state.tonic,stage.state.custom,[...new Set(stage.scene.notes.map(q=>q.name))].sort()])
  assert.deepEqual([id,tab,tonic,custom,names],[undefined,'neck','G',[2,7,11],['A','D','F♯']])
  console.log('Song chords, home and transfer to the neck passed')
}

async function main() {
  const browser=await chromium.launch({args:['--mute-audio']})
  try {
    const p=await start(browser)
    await major(p)
    await comparisons(p)
    await song(p)
    await p.close()
    const broken=await start(browser,true)
    await open(broken,'major-chord')
    await assert.rejects(concealed(broken),{code:'ERR_ASSERTION',message:/printed heading/})
    await move(broken,'show').click()
    await button(broken,'Turn over').click()
    await assert.rejects(inversion(broken),{code:'ERR_ASSERTION',message:/wrong pitches/})
    await broken.close()
    assert.deepEqual(errors,[])
    console.log('Early answer and inverted octave faults caught')
  } finally { await browser.close() }
}
main().catch(e=>{console.error(e); process.exitCode=1})
