'use strict'
// With serve.mjs running. Observe the actual source starts on a fresh
// stage. listen.test.cjs separately measures the final audio signal.
const {chromium}=require(process.env.PW||'playwright')
const assert=require('node:assert/strict')
const trace=`
import * as sound from './sound.js?original'
export * from './sound.js?original'
const waves=new WeakMap(), osc=OscillatorNode.prototype, buf=AudioBufferSourceNode.prototype
const create=BaseAudioContext.prototype.createPeriodicWave, wave=osc.setPeriodicWave
const start=osc.start, strike=buf.start, starts=new WeakMap()
BaseAudioContext.prototype.createPeriodicWave=function(real,imag,...args) {
  const w=create.call(this,real,imag,...args)
  const power=imag.map((b,i)=>b*b+real[i]*real[i])
  const sum=a=>a.reduce((s,x)=>s+x,0)
  waves.set(w,sum(power.slice(3))/sum(power))
  return w
}
osc.setPeriodicWave=function(w) { waves.set(this,waves.get(w)); return wave.call(this,w) }
osc.start=function(t) {
  if (window.wrong) this.frequency.value/=2
  start.call(this,t)
  window.hits?.push({t,hz:this.frequency.value,upper:waves.get(this)??0})
}
buf.start=function(t,...args) { starts.set(this,t); return strike.call(this,t,...args) }
export async function play(...args) {
  const v=await sound.play(...args)
  if (v.key>=480 && v.b.buffer.duration>0) window.hits?.push({t:starts.get(v.b),note:[v.s,v.f,v.midi]})
  return v
}`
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
    const open=w=>p.evaluate(w=>stage.open({id:'word',w}),w)
    async function take(act,times,hz=[]) {
      await p.evaluate(()=>{window.hits=[]})
      await act()
      await p.waitForFunction(n=>hits.length>=n,times.length,{timeout:15000})
      const {events,neck,raised}=await p.evaluate(()=>{
        const {notes,loose}=stage.board.cur.scene
        return {events:hits.sort((a,b)=>a.t-b.t),neck:notes.map(n=>[n.s,n.f,n.midi]),
          raised:loose.filter(n=>n.solid).map(n=>n.midi)}
      })
      const tones=events.filter(e=>e.hz)
      const hand=events.filter(e=>e.note).map(e=>e.note)
      assert.deepEqual(events.map(e=>Math.round(1000*(e.t-events[0].t))),times)
      assert.deepEqual(tones.map(e=>+e.hz.toFixed(2)),hz,'oscillator pitches')
      for (const [s,f,m] of [...hand,...neck]) assert.equal([40,45,50,55,59,64][s]+f,m)
      return {tones,hand,neck,raised}
    }
    await open('frequency')
    const pure=await take(()=>move('hear'),[0,1520],[220,440])
    assert.deepEqual(pure.tones.map(e=>e.upper),[0,0])
    await move('show')
    const {x,y}=await p.evaluate(()=>{
      const r=document.querySelector('#flat').getBoundingClientRect(), pt=stage.board.where(4,5)
      return {x:r.x+pt.x,y:r.y+pt.y}
    })
    const tapped=await take(()=>p.mouse.click(x,y),[0,1520],[329.63,659.26])
    assert.ok(tapped.neck.some(([s,f,m])=>s===4 && f===5 && m===64))
    assert.ok(tapped.neck.some(([s,f,m])=>s===4 && f===17 && m===76))
    assert.deepEqual(tapped.raised,[76])
    const song=await take(()=>move('song'),[0,0,0,0,0,0,1450,2970],[82.41,164.81])
    assert.deepEqual(song.hand,[[0,0,40],[1,2,47],[2,2,52],[3,0,55],[4,0,59],[5,0,64]])
    console.log('Hear it, E4 fret to E5 and open Em before E2 to E3 passed')

    await open('octave-number')
    // The song leaves the Library in G. The third heading there is B4.
    await move('show')
    const top=()=>p.locator('#pic [data-index="22"]').click()
    assert.deepEqual((await take(top,[0])).hand,[[5,7,71]])
    await move('key')
    await p.locator('#idea [data-k="ihC"]').click()
    await move('show')
    const high=await take(top,[0])
    assert.deepEqual(high.hand,[[5,0,64]])
    assert.deepEqual(high.raised,[64])
    await open('timbre')
    const {tones}=await take(()=>move('hear'),[0,1520],[440,440])
    assert.ok(tones[0].upper>.1 && tones[0].upper<.2 && tones[1].upper>.5)
    await move('show')
    const bridge=await take(()=>p.locator('#pic [data-index="23"]').click(),[0],[440])
    assert.equal(bridge.tones[0].upper,tones[1].upper)
    assert.deepEqual(bridge.neck,[[5,5,69]])
    console.log('B4 and E4 headings, A4 neck and bridge, bridge replay passed',tones.map(t=>t.upper))
    await open('frequency')
    await p.evaluate(()=>{window.wrong=true})
    await assert.rejects(take(()=>move('hear'),[0,1520],[220,440]),{code:'ERR_ASSERTION',message:/oscillator pitches/})
    assert.deepEqual(errors,[])
    console.log('Planted octave error caught')
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e); process.exitCode=1})
