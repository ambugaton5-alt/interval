'use strict'
// With serve.mjs running. Check the real buffer starts against the pieces
// and fret lights on the stage, including a held bass across three grips.
const {chromium}=require(process.env.PW||'playwright')
const assert=require('node:assert/strict')
const trace=`
import * as sound from './sound.js?original'
export * from './sound.js?original'
const starts=new WeakMap(), proto=AudioBufferSourceNode.prototype, start=proto.start
proto.start=function(t,...rest) { starts.set(this,t); return start.call(this,t,...rest) }
window.heard=sound.heard
export async function play(...args) {
  if (window.wrong) args[3]++
  const v=await sound.play(...args)
  if (v.key>=480) window.hits?.push({t:starts.get(v.b),note:[+v.s,v.f,v.midi]})
  return v
}`
const I=[48,52,55,60], IV=[41,48,53,57], V=[43,50,55,59], vi=[45,52,57,60]
const dm=[50,57,60,65], g7=[43,50,59,65]
const scores={
  'roman-numerals':[I,vi,IV,V], nashville:[I,IV,V,vi],
  'chord-function':[I,IV,[43,50,53,59],I], vamp:[dm,g7,dm,g7],
  ostinato:[[48,64],[48,67],[48,64],[45,64],[45,67],[45,64]],
  ground:[[48,64],[50,65],[43,62],[48,64],[48,67],[50,65],[43,59],[48,60]],
  'rhythm-changes':[[45,52,55,60],[45,52,55,61]],
  gospel:[IV,[42,48,51,57],[43,48,52,55]]
}

function check(word,solo,{hits,frames}) {
  const expected=scores[word].map((c,i)=>{
    const bass=solo==='Bass', only=bass?[c[0]]:solo?[c.at(-1)]:c
    const held=word==='ostinato' && i%3
    const raised=i+(bass?8:solo==='Top'?8*(c.length-1):0)
    const midi=word==='rhythm-changes'||word==='ostinato'&&!bass?only.at(-1):only[0]
    return {raised,midi,only,attack:held?only.slice(1):only}
  }).filter(c=>c.attack.length)
  const times=[...new Set(hits.map(e=>e.t))]
  assert.deepEqual(hits.map(e=>e.note[2]),expected.flatMap(c=>c.attack),'sounding pitches')
  assert.equal(times.length,expected.length,'simultaneous attacks')
  assert.deepEqual(frames.map(f=>f.raised),expected.map(c=>[[c.raised,c.midi]]),'paper order')
  for (const [i,{only,midi,attack}] of expected.entries()) {
    const {t,hand,solid}=frames[i]
    assert.ok(t>=times[i] && t<(times[i+1]??Infinity),'lit during its own attack')
    assert.deepEqual(solid,[midi])
    assert.deepEqual(hand.map(n=>n[2]),only)
    for (const [s,f,m] of hand) assert.equal([40,45,50,55,59,64][s]+f,m)
    const played=hits.filter(e=>e.t===times[i]).map(e=>e.note)
    assert.deepEqual(played,hand.slice(-attack.length),'sounding strings and frets')
    if (attack.length<only.length) assert.deepEqual(hand[0],frames[i-1].hand[0])
  }
}

async function main() {
  const browser=await chromium.launch({args:['--mute-audio']})
  try {
    const p=await browser.newPage({viewport:{width:1720,height:900},reducedMotion:'reduce'})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/sound.js',r=>r.fulfill({contentType:'text/javascript',body:trace}))
    await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute')
    await p.waitForFunction(()=>window.stage?.library && stage.catalogue && stage.words)
    const move=k=>p.locator('#idea .moves [data-move='+k+']').click()
    async function take(word,solo='',replay=false) {
      await p.evaluate(w=>stage.open({id:'word',w}),word)
      await move('show')
      await p.evaluate(()=>{
        window.hits=[]
        window.framesSeen=[]
        const echo=stage.ex.echo
        stage.ex.echo=into=>{
          echo(into)
          const t=heard(), {loose,notes}=stage.board.cur.scene
          const lit=n=>into[32*n.s+n.f]>0
          const raised=loose.filter(n=>n.solid)
          if (!hits.length || t<hits[0].t || !raised.every(lit) || !notes.every(lit)) return
          if (framesSeen.at(-1)?.raised[0][0]===raised[0].f) return
          framesSeen.push({t,raised:raised.map(n=>[n.f,n.midi]),
            hand:notes.map(n=>[n.s,n.f,n.midi]),solid:notes.filter(n=>n.solid).map(n=>n.midi)})
        }
      })
      if (solo) await p.locator('#idea .leaf').getByRole('button',{name:solo,exact:true}).click()
      else await move('hear')
      if (replay) {
        await p.waitForFunction(()=>framesSeen.length>=2)
        await p.evaluate(()=>{
          const press=()=>document.querySelector('#idea .moves [data-move=hear]').click()
          press()
          window.hits=[]
          window.framesSeen=[]
          press()
        })
      }
      await p.waitForFunction(()=>hits.length && !stage.ex.busy)
      check(word,solo,await p.evaluate(()=>({hits,frames:framesSeen})))
      console.log(word,solo||(replay?'rapid replay':'full chart'),'passed')
    }
    for (const word of Object.keys(scores)) await take(word)
    await take('ostinato','Bass')
    await take('ground','Top')
    await take('vamp','Top')
    await take('chord-function','Top')
    await take('rhythm-changes','Thirds')
    await take('vamp','',true)
    await p.evaluate(()=>{window.wrong=true})
    await assert.rejects(take('ostinato'),{code:'ERR_ASSERTION',message:/sounding pitches/})
    assert.deepEqual(errors,[])
    console.log('Planted semitone shift caught')
  } finally { await browser.close() }
}
main().catch(e=>{console.error(e); process.exitCode=1})
