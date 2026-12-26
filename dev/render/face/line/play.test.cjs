'use strict'
// Run with serve.mjs in another shell. PLANT=jump moves the clock one frame.
const { chromium } = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')

;(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME, args:['--mute-audio','--autoplay-policy=no-user-gesture-required']})
  try {
    const p = await browser.newPage({viewport:{width:1720,height:900}}), errors = []
    p.on('pageerror', e => errors.push(e.message))
    await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute')
    await p.waitForFunction(() => window.stage?.catalogue)
    await p.evaluate(() => stage.band.open())
    const result = await p.evaluate(async plant => {
      const {timeline,transport} = await import('/dev/render/face/line/play.js')
      const sound = await import('/dev/render/face/sound.js')
      const app = await import('/dev/render/face/band.js')
      const need = (ok,msg) => { if (!ok) throw Error(msg) }
      const wait = ms => new Promise(r => setTimeout(r,ms))
      async function until(test) {
        for (let i=0; i<600; i++) {
          if (test()) return
          await wait(50)
        }
        throw Error('No playback: '+stage.band.reason())
      }

      need(timeline(null).length===0,'cold page')
      const form = stage.band.build(stage.list.find(t => t.title==='Four Chords in G'))
      const tempo = 120, bars = timeline(form,tempo)
      need(bars.slice(0,4).map(b=>b.a).join()==='0,4,8,12','first four changes')
      const P = {open_:()=>sound.open(true), rhythm:stage.rhythm, redraw:()=>{}, restoreBand:()=>stage.band.use(form)}
      const frames = [], guide = {s:3,f:0,midi:55}
      const player = transport(P,{form,tempo,frame:(beat,key)=>frames.push({beat,key})})
      // A tap without the band is audible through the page's own master gain.
      const analyser = sound.clock().createAnalyser(), samples = new Float32Array(2048)
      P.open_()
      sound.desk().connect(analyser)
      const loud = () => { analyser.getFloatTimeDomainData(samples); return samples.some(v=>Math.abs(v)>.001) }
      player.guide(guide)
      await until(loud)
      player.quiet()
      await until(()=>!loud())
      need(!player.playing,'a fret audition started the band')
      player.key(0)
      const win = {a:2,z:6}
      need(await player.play(win),'no plan')
      await until(()=>frames.length>0)
      const t = IntervalBand.transport
      const expected = t.startFrame, gen = t.gen, cycle = t.cycle
      const first = stage.rhythm.at.plan, events = first.events
      need(Math.abs(first.length-2)<1e-7,'cut did not last four beats')
      need(events.length>0 && events.every(e=>e.t>=0 && e.t<first.length),'range leaked')
      player.guide(guide)
      player.quiet()
      player.guide({...guide,f:1,midi:56})
      player.key(2)
      if (plant==='jump') t.startFrame++
      need(t.startFrame===expected && t.gen===gen && t.cycle===cycle,'the band clock moved')
      await until(()=>frames.at(-1).key===2)
      const second = stage.rhythm.at.plan
      need(t.startFrame===expected+Math.round(first.length*t.sr)*(t.cycle-cycle) && t.gen===gen,'restart across the seam')
      need(frames.every(f=>f.beat>=2 && f.beat<6),'cursor outside loop')
      need(events.some(e=>Number.isFinite(e.n)) && events.length===second.events.length,'lost the song')
      need(events.every((e,i)=>e.t===second.events[i].t && (e.n==null || e.n+2===second.events[i].n)),'wrong transposition')
      player.stop()
      need(!player.playing && !t.playing,'stop left the transport running')
      analyser.disconnect()

      const mixed = structuredClone(form)
      mixed.sections = mixed.sections.slice(0,2)
      Object.assign(mixed.sections[1],{tempo:80,meter:'3/4'})
      const changes = timeline(mixed,120)
      need(changes[4].a===16 && changes[4].z===19,'section metre')
      const line = transport(P,{form:mixed,tempo,frame:()=>{}})
      await line.play({a:15,z:18})
      await until(()=>stage.rhythm.at)
      need(Math.abs(stage.rhythm.at.plan.length-2)<1e-7,'tempo over a section boundary')
      line.stop()

      const {make} = await import('/dev/render/face/over.js')
      const scale = make({tonic:'G',scale:'dorian',style:'funk'})
      const scaleLine = timeline(scale,scale.bpm)
      need(scaleLine.length>=4 && scaleLine.at(-1).z===16,'scale chart')
      const backing = transport(P,{form:scale,tempo:scale.bpm,frame:()=>{}})
      await backing.play({a:3,z:6})
      await until(()=>stage.rhythm.at)
      need(stage.rhythm.at.plan.events.some(e=>Number.isInteger(e.n)),'silent scale track')
      backing.stop()
      await backing.play({a:1,z:2})
      await until(()=>stage.rhythm.at)
      const oneBeat = stage.rhythm.at.plan
      need(Math.abs(oneBeat.length-60/scale.bpm)<1e-7, 'wrong single beat length')
      need(oneBeat.events.some(e=>e.k==='on' && e.inst==='keys') &&
        oneBeat.events.some(e=>e.k==='on' && e.inst==='bass'),'lost a chord held across a cut')
      backing.stop()

      let chords = 0
      for (const track of stage.list) {
        const f = app.build(track), marks = app.score(f).marks, l = timeline(f,f.tempo)
        need(marks.length===l.length,track.title+' changed length')
        for (let i=0; i<l.length; i++) {
          const {si,bi,seg,t} = marks[i], b = l[i]
          need(si===b.section && bi===b.bar && (seg||0)===b.i && b.z>b.a,track.title+' wrong change '+i)
          if (!f.sections.some(s=>s.tempo || s.meter)) need(Math.abs(b.a*60/f.tempo*(f.meter.endsWith('/8') && !['6/8','12/8'].includes(f.meter)?.5:1)-t)<1e-6,track.title+' split '+i)
          chords++
        }
      }
      return {songs:stage.list.length,chords}
    },process.env.PLANT)
    assert.deepEqual(errors,[])
    console.log(result.songs+' songs, '+result.chords+' chord positions. Beat cut, clock, guide, key, section tempo and scale backing passed.')
  } finally { await browser.close() }
})().catch(e=>{console.error(e);process.exitCode=1})
