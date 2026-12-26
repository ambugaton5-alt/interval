'use strict'
// node first-hear.cjs --scores   checks every note without a server.
// PLAYWRIGHT=<playwright> PORT=41760 node first-hear.cjs   also checks
// the page's plans, then plays the twelve examples on the live transport.
// Run these two browser checks separately with --plans and --live.
// For the live meter leave the browser free to sample the 280 ms notes.
const assert = require('node:assert/strict')
const open = [40,45,50,55,59,64]
const roots = { C:60, Db:61, D:62, Eb:63, E:52, F:53, Fs:54, G:55, Ab:56, A:57, Bb:58, B:59 }
const ms = t => Math.round(t*1e6)/1000

// Independent reading in milliseconds and semitones from home. Each row
// is one attack, even where four strings have to sound at the same time.
function written(id, root) {
  const out = []
  const add = (t,d,...pitches) => out.push({ t, off:t+d-10, notes:pitches.map(i=>i+root) })
  const I=[0,4,7,12], V=[-5,2,7,11], IV=[5,9,12]
  const sets = {
    cadences:[V,I,IV,I,I,V,V,[-3,4,9,12]],
    secondary:[[-10,-3,0,5],[-10,-3,0,6],[-5,-1,2,7]],
    borrowed:[IV,[5,8,12],I],
    tritone:[[-5,-1,5],[-11,-1,5],[-12,0,4]],
    guides:[[-10,0,5],[-5,-1,5],[-12,-1,4]],
    pedal:[[-12,0,4,7],[-12,0,5,9],[-12,-1,2,7],[-12,0,4,7]],
    overtones:[[0,7],[0,1]]
  }
  if (sets[id]) sets[id].forEach((chord,i)=>{
    if (id==='cadences') add(Math.floor(i/2)*3100+i%2*1100,i%2?1450:1050,...chord)
    else if (id==='pedal') add(1220*i,1160,...chord)
    else if (id==='overtones') add(2600*i,2200,...chord)
    else add(1800*i,1650,...chord)
  })
  if (id==='bass') {
    const fall=[0,-2,-4,-5]
    fall.forEach((n,i)=>{
      add(720*i,680,n)
      add(3440+720*i,680,-i,3,7,12)
      add(6880+720*i,680,n,n+7,n+(i?16:15))
    })
  }
  if (id==='minors') {
    const major=[0,2,4,5,7,9,11,12], minor=[0,2,3,5,7,8,10,12]
    ;[minor.map(n=>n-3),major,minor].forEach((scale,i)=>
      scale.forEach((n,j)=>add(3500*i+377*j,j===7?660:340,n)))
  }
  if (id==='motif') {
    const first=[5,9,7,5]
    ;[first,first.map(n=>n+2),[5,9,7,12]].forEach((row,i)=>
      row.forEach((n,j)=>add(2640*i+[0,365,730,1460][j],j<2?330:680,n)))
  }
  if (id==='target') {
    for (const t of [0,2660,5320]) add(t,1310,...I)
    add(2250,370,11)
    add(4500,370,14)
    add(4910,370,11)
  }
  if (id==='form') {
    const parts={A:[0,4],B:[7,2],V:[2,4],C:[7,12]}
    for (const [start,form] of [[0,'AABA'],[3880,'AAB'],[6920,'VCVC']])
      Array.from(form,(part,i)=>parts[part].forEach((n,j)=>add(start+i*840+j*310,280,n)))
  }
  assert.ok(out.length,id)
  return out.sort((a,b)=>a.t-b.t)
}

// Follow the actual string, including its release. Every release names
// the attack it ends. A fresh attack must find that string free.
function check(plan, expected) {
  const rows=new Map(), sounding=new Map()
  let last=0
  for (const e of plan.events) {
    const t=ms(e.t)
    assert.ok(t>=last,'events out of order')
    last=t
    assert.equal(e.inst,'gtr')
    if (e.k==='pluck') {
      const fret=e.n-open[e.s]
      assert.ok(Number.isInteger(fret) && fret>=0 && fret<=22)
      assert.ok(e.v>0 && e.v<=1 && !e.mute)
      assert.ok(!sounding.has(e.s),'a string is still ringing')
      if (!rows.has(t)) rows.set(t,{t,notes:[]})
      const row=rows.get(t)
      row.notes.push(e.n)
      sounding.set(e.s,row)
    } else {
      assert.equal(e.k,'damp')
      const row=sounding.get(e.s)
      assert.ok(row && row.t===ms(e.t0),'wrong release')
      assert.ok(t>row.t)
      row.off ??= t
      assert.equal(row.off,t,'part of a chord cut short')
      sounding.delete(e.s)
    }
  }
  assert.equal(sounding.size,0)
  for (const row of rows.values()) row.notes.sort((a,b)=>a-b)
  assert.deepEqual([...rows.values()],expected)
  assert.equal(ms(plan.length),expected.at(-1).off+560)
}

let caught=0
function fault(original,verify,plant) {
  const bad=structuredClone(original)
  plant(bad)
  assert.throws(()=>verify(bad),assert.AssertionError)
  caught++
}

function scores(pictures,score) {
  let attacks=0,plucks=0
  for (const [id,make] of Object.entries(pictures)) for (const [key,root] of Object.entries(roots)) {
    const p=make(key.replace('s','♯').replace('b','♭'))
    const plan=score(p), expected=written(id,root)
    const verify=x=>check(x,expected)
    verify(plan)
    attacks+=expected.length
    plucks+=expected.flatMap(r=>r.notes).length
    for (const q of p.play) {
      const s=6-q.string
      assert.equal(open[s]+q.fret,q.midi)
      assert.ok(plan.events.some(e=>e.k==='pluck' && e.s===s && e.t===q.t && e.n===q.midi))
    }
    // Move an attack with its matching release, preserving its duration.
    fault(plan,verify,x=>{
      const q=x.events[0], damp=x.events.find(e=>e.k==='damp' && e.s===q.s)
      q.t+=.02
      damp.t0+=.02
      damp.t+=.02
      x.events.sort((a,b)=>a.t-b.t)
    })
    fault(plan,verify,x=>x.events[0].n++)
    fault(plan,verify,x=>x.events.find(e=>e.k==='damp').t-=.05)
    fault(plan,verify,x=>x.events.pop())
    fault(plan,verify,x=>x.events.unshift({...x.events[0]}))
    fault(plan,verify,x=>x.length-=.5)
  }
  console.log('Scores',Object.keys(pictures).length,'ideas ×',Object.keys(roots).length,
    'keys,',attacks,'attacks,',plucks,'plucks,',caught,'planted faults caught')
}

// Inspect the plan handed to the transport before and after the answer.
// This part deliberately intercepts play. The next part runs it for real.
async function pagePlans({ids,keys}) {
  const {rhythm}=stage, saved=rhythm.play, out=[]
  let current
  rhythm.play=async (_owner,plan,bpm)=>{
    if (bpm!==60 || plan(1).events.length) throw Error('tempo or repeat')
    current=plan(0)
    return true
  }
  const press=selector=>{
    current=null
    const button=document.querySelector(selector)
    if (!button) throw Error(stage.ex.id+' missing '+selector)
    button.dispatchEvent(new MouseEvent('click',{bubbles:true}))
    if (!current || !stage.ex.busy) throw Error(stage.ex.id+' no plan '+selector)
    stage.ex.stop()
    return current
  }
  try {
    for (const id of ids) for (const tonic of keys) {
      current=null
      stage.showIdea(id,{tonic})
      if (current || stage.ex.busy || !stage.scene.notes.length) throw Error(id+' needs a quiet example')
      const opening=press('#idea [data-k=iplay]')
      document.querySelector('#idea [data-move=guess]').click()
      const question=press('#idea [data-k=iplay]')
      const answer=press('#idea [data-k=iShowme]')
      const solos=[]
      if (tonic==='C') for (const hit of document.querySelectorAll('#pic rect[data-index]')) {
        const i=+hit.dataset.index
        const {events}=press('#pic rect[data-index="'+i+'"]')
        const raised=stage.board.cur.scene.loose.find(n=>n.solid)
        solos.push([i,raised?.midi,events])
      }
      out.push({id,tonic,opening,question,answer,solos})
      stage.closeIdea()
    }
  } finally {rhythm.play=saved}
  return out
}

// An analyser in parallel with each output connection. Keep only a peak,
// never any recordings. Do not replace the browser's audio destination.
function meter() {
  const connect=AudioNode.prototype.connect, taps=[], data=new Float32Array(2048)
  AudioNode.prototype.connect=function(destination,...args) {
    if (destination===this.context.destination) {
      const analyser=this.context.createAnalyser()
      analyser.fftSize=data.length
      connect.call(this,analyser)
      taps.push(analyser)
    }
    return connect.call(this,destination,...args)
  }
  window.level=()=>{
    let peak=0
    for (const a of taps) {
      a.getFloatTimeDomainData(data)
      for (const x of data) peak=Math.max(peak,Math.abs(x))
    }
    return peak
  }
}

async function listen({id,volume}) {
  stage.showIdea(id,{tonic:'C'})
  stage.change({volume})
  document.querySelector('#idea [data-move=guess]').click()
  document.querySelector('#idea [data-k=iShowme]').click()
  const until=performance.now()+40000
  let plan,peak=0,at=0,beat=0,gap=0
  while (stage.ex.busy) {
    if (performance.now()>until) throw Error(id+' never stopped')
    const q=stage.band.turning()
    if (q && !q.plan.pass) {
      plan ??= structuredClone(q.plan)
      gap=Math.max(gap,q.beat-beat)
      beat=q.beat
      const v=level()
      peak=Math.max(peak,v)
      if (v>.005) at=beat
      if (!volume && beat>.75) stage.ex.stop()
    }
    await new Promise(r=>setTimeout(r,12))
  }
  if (!plan || stage.band.turning() || document.querySelector('#idea [role=alert]'))
    throw Error(id+' transport '+stage.band.reason()+' '+document.querySelector('#idea').innerText)
  stage.closeIdea()
  return {plan,peak,at,beat,gap}
}

async function browserChecks(pictures) {
  const {chromium}=require(process.env.PLAYWRIGHT||process.env.PW||'playwright')
  const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']})
  const ids=Object.keys(pictures),keys=Object.keys(roots)
  const url='http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat'
  try {
    const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}), errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(meter)
    await page.goto(url)
    await page.waitForFunction(()=>window.stage?.band.ready() && stage.catalogue,null,{timeout:90000})
    if (!process.argv.includes('--live')) {
      const views=await page.evaluate(pagePlans,{ids,keys})
      let notes=0
      for (const {id,tonic,opening,question,answer,solos} of views) {
        for (const plan of [opening,question,answer]) {
          check(plan,written(id,roots[tonic]))
          assert.equal(plan.countIn,0)
          assert.equal(plan.secPerBeat,1)
        }
        if (tonic!=='C') continue
        const p=pictures[id]()
        assert.equal(new Set(solos.map(([i])=>i)).size,p.play.length)
        for (const [i,raised,events] of solos) {
          const q=p.play.find(n=>n.id===i)
          assert.equal(raised,q.midi)
          assert.deepEqual(events.map(e=>[e.k,e.s]),[['pluck',6-q.string],['damp',6-q.string]])
          assert.equal(events[0].n,q.midi)
          assert.equal(events[0].t,0)
          assert.ok(events[1].t>0)
          notes++
        }
      }
      assert.deepEqual(errors,[])
      console.log(views.length*3,'page plans,',notes,'single notes in C')
    }
    if (process.argv.includes('--plans')) return
    const quiet=await page.evaluate(listen,{id:'cadences',volume:0})
    assert.ok(quiet.peak<.001 && quiet.beat>=.75,'zero volume or early stop failed')
    let plucks=0
    for (const id of ids) {
      const result=await page.evaluate(listen,{id,volume:.8}), expected=written(id,60)
      const verify=({plan,peak,at,beat,gap})=>{
        const samples=' (last signal '+ms(at)+' ms, last frame '+ms(beat)+' ms, longest gap '+ms(gap)+' ms)'
        check(plan,expected)
        assert.equal(plan.countIn,0)
        assert.equal(plan.secPerBeat,1)
        assert.ok(peak>.01 && peak<1,id+' silent or clipped')
        assert.ok(ms(at)>expected.at(-1).t,id+' no signal at last attack'+samples)
        assert.ok(Math.abs(beat-plan.length)<.65,id+' stopped early'+samples)
      }
      verify(result)
      fault(result,verify,x=>x.peak=0)
      fault(result,verify,x=>x.at=0)
      fault(result,verify,x=>x.plan.secPerBeat=.5)
      plucks+=result.plan.events.length/2
      console.log(id,'peak',result.peak.toFixed(4))
    }
    await page.waitForTimeout(1400)
    const tail=await page.evaluate(()=>level())
    assert.ok(tail<.01,'sound after stop')
    assert.deepEqual(errors,[])
    console.log(ids.length,'live passes,',plucks,'plucks, zero volume silent, tail',tail.toFixed(5),
      'and',caught,'planted faults caught in total')
  } finally {await browser.close()}
}

;(async()=>{
  const {pictures}=await import('./index.js'), {score}=await import('./far.js')
  scores(pictures,score)
  if (!process.argv.includes('--scores')) await browserChecks(pictures)
})().catch(e=>{console.error(e);process.exitCode=1})
