'use strict'
// With serve.mjs running, node harmony/listen.test.cjs.
const assert=require('node:assert/strict')
const {chromium}=require(process.env.PW||'playwright')
const rows=[[48,64],[48,67],[48,64],[45,64],[45,67],[45,64]]
const ms=seconds=>Math.round(seconds*1000)

async function scores() {
  const {model,'harmony/listen':{recording,idFor},'harmony/music':{arrange,borrow},'harmony/studies':{study,words}}=
    await require('../tools/engines.cjs').load('model','harmony/listen','harmony/music','harmony/studies')
  const card=(word,groups,mark)=>({word,columns:groups.map(notes=>({notes,mark}))})
  const columns=[[50,53,57,60],[43,50,53,59]]
  const vamp=card('vamp',[...columns,...columns],2)
  const pick=part=>recording(vamp,{part}).map(n=>n.midi)
  assert.deepEqual(pick('bass'),[50,43,50,43])
  assert.deepEqual(pick('top'),[60,59,60,59])
  assert.deepEqual(pick('mark'),[57,53,57,53])
  assert.deepEqual(pick('all'),[...columns,...columns].flat())
  const gap=recording(card('rhythm-changes',columns,0))
  assert.ok(gap[4].t-gap[0].d>.4)
  const ground=recording(card('ground',[...rows,...rows.slice(0,2)],0))
  assert.equal(ground.length,16)
  assert.equal(new Set(ground.map(n=>n.t)).size,8)
  assert.deepEqual(recording(card('roots',[[48],[53],[55]],0)).map(e=>e.id),[0,1,2])
  for (const word of words) for (const alt of [false,true]) {
    const chart=[{name:'Am'},{name:'C/E'}]
    for (const source of [study(word,'C',alt),borrow(word,'C',chart,alt)]) {
      const page=arrange(model.instrument(model.clean({})),source)
      const all=recording(page)
      assert.equal(new Set(all.map(e=>e.id)).size,all.length)
      assert.deepEqual(all.filter(e=>e.id<8).map(e=>e.midi),page.columns.map(c=>c.notes[c.mark]))
    }
  }
  for (let mark=0;mark<4;mark++) {
    const ids=Array.from({length:8},(_,i)=>Array.from({length:4},(_,j)=>idFor(i,j,mark)))
    ids.forEach((row,i)=>assert.equal(row[mark],i))
    assert.deepEqual(ids.flat().sort((a,b)=>a-b),Array.from({length:32},(_,i)=>i))
  }

  const demos=[]
  let checks=0
  for (const t of IntervalInstruments.TUNINGS) for (const hand of ['left','right']) for (let capo=0;capo<=9;capo++) {
    const it=model.instrument(model.clean({inst:t.instrument,tuning:t.id,hand,capo}))
    const page=arrange(it,study('ostinato')), {shift}=page
    const events=recording(page)
    assert.deepEqual(events.map(e=>e.midi-shift),[48,64,67,64,45,64,67,64])
    assert.deepEqual(events.map(e=>ms(e.t)),[0,0,390,780,1170,1170,1560,1950])
    assert.deepEqual(events.map(e=>e.id),[8,0,1,2,11,3,4,5])
    assert.deepEqual(recording(page,{part:'bass'}).map(e=>e.midi-shift),[48,45])
    assert.deepEqual(recording(page,{part:'top'}).map(e=>e.midi-shift),[64,67,64,64,67,64])
    for (const j of [0,4]) for (const e of events.slice(j+1,j+4)) {
      assert.notEqual(events[j].s,e.s??e.part)
      assert.ok(events[j].t+events[j].d>e.t+.25)
    }
    for (const one of [0,2,5]) assert.deepEqual(recording(page,{one,part:'bass'}).map(e=>[e.t,e.midi-shift]),
      rows[one].map(m=>[0,m]))
    checks++
    if (hand==='right' && !capo && ['standard','sevenString','eightString','openD','openG',
      'bassStandard','ukuleleHighG','ukuleleBaritone','banjoOpenG'].includes(t.id))
      demos.push({name:t.id,it,events})
  }
  console.log(checks,'tuning, hand and capo combinations. All parts, solo columns and 32 lights passed.')
  return demos
}

// Tap the final mix and the two dry parts, separating the bass tail
// from the room and melody. A fourth input counts successive samples.
const capture=`
registerProcessor('meter',class extends AudioWorkletProcessor {
  process([mix,bass,top,ruler]) {
    const peak=x=>x?.reduce((v,a)=>Math.max(v,Math.abs(a)),0)||0
    this.blocks??=[]
    this.blocks.push([currentFrame,peak(mix[0]),peak(bass[0]),peak(top[0]),ruler[0]?.[0]])
    if (this.blocks.length===16) { this.port.postMessage(this.blocks); this.blocks=[] }
    return true
  }
})`
const tap=`
import * as real from './sound.js?original'
export * from './sound.js?original'
export async function play(...args) {
  const v=await real.play(...args)
  v.g.connect(window.meter,0,v.key>=488?1:2)
  window.voices.push(v)
  return v
}`
async function measure({demos,capture}) {
  const sound=await import('/dev/render/face/sound.js')
  const {player}=await import('/dev/render/face/pitch/listen.js')
  const ctx=sound.clock(), connect=AudioNode.prototype.connect
  let final
  AudioNode.prototype.connect=function(d,...args) {
    if (d===ctx.destination) final=this
    return connect.call(this,d,...args)
  }
  await sound.open(false)
  AudioNode.prototype.connect=connect
  const url=URL.createObjectURL(new Blob([capture],{type:'text/javascript'}))
  await ctx.audioWorklet.addModule(url)
  URL.revokeObjectURL(url)
  window.meter=new AudioWorkletNode(ctx,'meter',{numberOfInputs:4,numberOfOutputs:0})
  final.connect(meter)
  // Chrome can label two successive quanta with the same currentFrame,
  // then catch up. Check continuity in the audio itself, one ramp per loop.
  const ruler=ctx.createBufferSource(), period=32768
  ruler.buffer=ctx.createBuffer(1,period,ctx.sampleRate)
  const ramp=ruler.buffer.getChannelData(0)
  for (let i=0;i<period;i++) ramp[i]=i
  ruler.loop=true
  ruler.connect(meter,0,3)
  ruler.start()
  let blocks=[], errors=[]
  meter.port.onmessage=e=>blocks.push(...e.data)
  const p=player({open_:()=>sound.open(false),playing(){},board:()=>({wake(){}})},e=>errors.push(e.message))
  async function until(t) {
    const limit=performance.now()+6000
    while (!(blocks.at(-1)?.[0]>=t*ctx.sampleRate)) {
      if (performance.now()>limit) throw Error('No output')
      await new Promise(r=>setTimeout(r,15))
    }
  }
  async function take({name,it,events},mode='full') {
    sound.use(it)
    blocks=[]
    window.voices=[]
    if (mode==='collision') events=events.map((e,i)=>i===2?{...e,s:events[0].s}:e)
    await p.play(events)
    if (!p.busy) throw Error('No voices '+errors)
    const t=voices[0].t
    if (mode==='stop') {await until(t+.1); p.stop()}
    await until(t+(mode==='full'?2.4:1.05))
    const cuts=voices.map((v,i)=>Math.round(1000*(v.cut-v.t))-Math.round(1000*events[i].d))
    p.stop()
    const peak=(a,b,j)=>blocks.reduce((m,row)=>{
      const dt=row[0]/ctx.sampleRate-t
      return dt>=a && dt<b?Math.max(m,row[j]):m
    },0)
    const tail=[.83,2].map(s=>peak(s,s+.18,2))
    const tops=[0,.39,.78,1.17,1.56,1.95].map(s=>peak(s,s+.14,3))
    return {name,tail,tops,cuts,level:peak(mode==='stop'?.65:0,2.4,1),
      lost:blocks.flatMap(([frame,,,,n],i)=>i && n!==(blocks[i-1][4]+128)%period?[frame/ctx.sampleRate-t]:[])}
  }
  await until(ctx.currentTime+.15) // Let the worklet connect before starting the first capture.
  const good=[]
  for (const d of demos) good.push(await take(d))
  const collision=await take(demos[0],'collision')
  await until(ctx.currentTime+.5) // clear the room tail before measuring Stop
  const stopped=await take(demos[0],'stop')
  sound.volume(0)
  await until(ctx.currentTime+.25)
  const muted=await take(demos[0],'mute')
  return {good,collision,stopped,muted,errors}
}

async function main() {
  const demos=await scores()
  const b=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']})
  try {
    const p=await b.newPage()
    await p.route('**/test.html',r=>r.fulfill({contentType:'text/html',body:'<script>window.IL={}</script>'}))
    await p.route('**/sound.js',r=>r.fulfill({contentType:'text/javascript',body:tap}))
    await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/test.html')
    const {good,collision,stopped,muted,errors}=await p.evaluate(measure,{demos,capture})
    assert.deepEqual(errors,[])
    assert.equal(good.length,9)
    const held=m=>assert.ok(m.tail[0]>.005,'bass fell silent')
    const uncut=m=>assert.deepEqual(m.cuts,Array(8).fill(0),'voice cut early')
    for (const m of good) {
      console.log(m.name,'peak',m.level.toFixed(4),'bass under last plucks',m.tail.map(v=>v.toFixed(6)))
      assert.deepEqual(m.lost,[],'missing frames relative to attack in '+m.name)
      assert.ok(m.level>.005 && m.level<1)
      assert.ok(m.tops.every(v=>v>.001))
      held(m)
      assert.ok(m.tail[1]>.005)
      uncut(m)
    }
    console.log('Stop, mute',stopped.level,muted.level,'collision',collision.tail[0],collision.cuts[0])
    assert.ok(stopped.level<.001 && muted.level<.00001)
    assert.throws(()=>held(collision),/bass fell silent/)
    assert.throws(()=>uncut(collision),/voice cut early/)
  } finally {await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
