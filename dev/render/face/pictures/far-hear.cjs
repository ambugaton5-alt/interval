'use strict'
// PW=<playwright> PORT=41762 node dev/render/face/pictures/far-hear.cjs
// Inspect the running band's first pass and sample the connection to each
// AudioDestinationNode. Keep scalar levels only. No microphone or recording.
const assert=require('node:assert/strict')
const {chromium}=require(process.env.PW||'playwright')
const url='http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat'
const wait=t=>new Promise(r=>setTimeout(r,t))

function meter() {
  const connect=AudioNode.prototype.connect, taps=[]
  AudioNode.prototype.connect=function(destination,...args) {
    if (destination===this.context.destination) {
      const a=this.context.createAnalyser()
      a.fftSize=2048
      connect.call(this,a)
      taps.push(a)
    }
    return connect.call(this,destination,...args)
  }
  const data=new Float32Array(2048)
  window.level=()=>{
    let peak=0
    for (const a of taps) {
      a.getFloatTimeDomainData(data)
      for (const x of data) peak=Math.max(peak,Math.abs(x))
    }
    return peak
  }
}

async function listen({id,part,volume}) {
  const sleep=t=>new Promise(r=>setTimeout(r,t))
  stage.showIdea(id,{seen:true,tonic:'C'})
  if (stage.ex?.id!==id) throw Error('Did not open '+id)
  stage.change({volume})
  const button=part==='both'?'iplay':'iPlay'+part
  document.querySelector('#idea [data-k='+button+']').click()
  if (!stage.ex.busy) throw Error(id+' did not start')
  const start=performance.now()
  let plan,peak=0,beat=0,at=0,frames=0
  while (stage.ex.busy) {
    if (performance.now()-start>40000) throw Error(id+' timed out')
    const q=stage.band.turning()
    if (q && !q.plan.pass) {
      plan??=structuredClone(q.plan)
      peak=Math.max(peak,level())
      if (level()>.005) at=q.beat
      beat=q.beat
      frames++
      if (volume===0 && beat>.75) stage.ex.stop()
    }
    await sleep(12)
  }
  if (!plan || stage.band.turning() || document.querySelector('#idea [role=alert]'))
    throw Error('Band failed for '+id+' '+stage.band.reason()+' '+document.querySelector('#idea').innerText)
  return {id,part,volume,plan,peak,beat,at,frames}
}

// Derive each pitch and pulse from the idea in C, without importing
// the page, the plate factory, its score or any string assignments.
const steps=(n,step,start=0)=>Array.from({length:n},(_,i)=>start+step*i)
function verify({id,part,volume,plan,peak,beat,at,frames}) {
  assert.equal(plan.secPerBeat,1)
  assert.equal(plan.countIn,0)
  assert.ok(frames>5)
  if (!volume) {assert.ok(peak<.001,'audible at zero volume');return}
  assert.ok(peak>.01 && peak<1,'silent or clipped')
  assert.ok(Math.abs(beat-plan.length)<.6,'transport ended early')
  const notes=plan.events.filter(e=>e.k==='pluck')
  assert.equal(plan.events.length,notes.length*2)
  const ringing=new Map()
  for (const e of plan.events) {
    assert.equal(e.inst,'gtr')
    const open=[40,45,50,55,59,64][e.s]
    if (e.k==='pluck') {
      assert.ok(e.v>0 && e.n>=open && e.n<=open+22)
      assert.ok(!ringing.has(e.s),'string already in use')
      ringing.set(e.s,e.t)
    } else {
      assert.equal(e.k,'damp')
      assert.equal(ringing.get(e.s),e.t0)
      assert.ok(e.t>e.t0 && e.t<plan.length)
      ringing.delete(e.s)
    }
  }
  assert.equal(ringing.size,0)
  assert.ok(at>notes.at(-1).t,'signal ends before last attack')
  const ordered=ns=>ns.slice().sort((a,b)=>a-b)
  const groups=[...new Set(notes.map(e=>e.t))].map(t=>ordered(notes.filter(e=>e.t===t).map(e=>e.n)))
  const pitches=notes.map(e=>e.n)
  if (id==='modulation') {
    const I=[0,4,7], V7=[5,7,11], pivot=[0,4,9], secondary=[0,2,6,9], next=[2,7,7,11]
    assert.deepEqual(groups.map(a=>ordered(a.map(m=>m%12))),[I,V7,I,pivot,secondary,next,secondary,next])
  }
  if (id==='mediants') {
    assert.deepEqual(groups,[[60,64,67],[59,68]])
    const shared=notes.find(e=>e.n===64)
    assert.ok(plan.events.find(e=>e.k==='damp' && e.s===shared.s).t>notes.at(-1).t)
  }
  if (id==='fourths') assert.deepEqual(groups,[[48],[53],[58],[63],steps(4,5,48)])
  if (id==='diminished') assert.deepEqual(pitches,steps(9,1).map(i=>60+Math.floor(i*1.5)))
  if (id==='whole') assert.deepEqual(pitches,[...steps(6,2,60),...steps(6,2,61)])
  if (id==='upper') {
    const triad=[62,66,69], shell=[48,52,58]
    assert.deepEqual(groups,[triad,shell,shell.concat(triad)])
  }
  if (id==='metric' || id==='counterpoint') {
    const rows=[]
    if (id==='counterpoint') {
      const times=steps(5,.8)
      if (part!=='high') rows.push([[60,62,64,62,60],times])
      if (part!=='low') rows.push([[67,65,67,71,72],times])
    } else {
      if (part!=='high') rows.push([Array(6).fill(48),steps(6,60/90)])
      if (part!=='low') rows.push([Array(8).fill(60),steps(8,60/120,2)])
    }
    const expected=rows.flatMap(([m,ts])=>ts.map((t,i)=>[t,m[i]]))
      .sort((a,b)=>a[0]-b[0] || a[1]-b[1])
    assert.equal(notes.length,expected.length)
    for (const [i,[t,m]] of expected.entries()) {
      assert.equal(notes[i].n,m)
      assert.ok(Math.abs(notes[i].t-t)<1e-6,'pulse moved')
    }
  }
}
;(async()=>{
  const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']})
  try {
    const page=await browser.newPage({viewport:{width:1720,height:900}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(meter)
    await page.goto(url)
    await page.waitForFunction(()=>window.stage?.band.ready() && stage.catalogue)
    verify(await page.evaluate(listen,{id:'mediants',part:'both',volume:0}))
    const ids=['metric','counterpoint','modulation','mediants','fourths','diminished','whole','upper']
    const rounds=[]
    let caught=0
    for (const id of ids) {
      for (const part of ['metric','counterpoint'].includes(id)?['both','high','low']:['both']) {
        const result=await page.evaluate(listen,{id,part,volume:.8})
        verify(result)
        rounds.push(result)
        console.log(id,part,result.plan.events.length/2,'plucks, peak',result.peak.toFixed(4))
        const fault=plant=>{
          const bad=structuredClone(result)
          plant(bad)
          assert.throws(()=>verify(bad),assert.AssertionError)
          caught++
        }
        fault(b=>b.peak=0)
        fault(b=>b.plan.events[0].n++)
        if (id==='metric' && part==='both') fault(b=>{
          const pulse=b.plan.events.find(e=>e.k==='pluck' && e.t===4)
          b.plan.events.find(e=>e.k==='damp' && e.s===pulse.s && e.t0===4).t0+=.03
          pulse.t+=.03
        })
      }
    }
    await wait(1400)
    const tail=await page.evaluate(()=>level())
    assert.ok(tail<.01,'sound after the last stop')
    assert.deepEqual(errors,[])
    console.log(ids.length,'ideas,',rounds.length,'passes,',rounds.reduce((n,r)=>n+r.plan.events.length/2,0),
      'plucks, zero volume silent, tail',tail.toFixed(5),',',caught,'planted faults caught')
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
