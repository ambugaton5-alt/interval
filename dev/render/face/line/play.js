// One clock. The band owns the loop. The guide has a separate voice on the
// same audio context, so taking it away never edits a scheduled chord.
import * as sound from '../sound.js'
import { slice } from '../bars/part.js'
import { stack } from '../homes/index.js'
import { barsOf, practiceChart } from '../over.js'
import { countedBeats } from '../../../src/ensemble/chart.mjs'
import { T } from '../../../src/ensemble/theory.mjs'

// The chart's units are the beats the band counts. A split bar can have
// unequal parts. Use the actual change marks once the arrangement is ready.
function positions(arr) {
  let start = 0, beat = 0, count = 0
  const rows = arr.marks.map(m => {
    if (!m.seg) {
      beat += count
      start = m.t
      count = m.beatsPerBar ?? arr.beatsPerBar
    }
    const spb = m.secPerBeat ?? arr.secPerBeat
    const a = beat + Math.round((m.t-start)/spb*1e6)/1e6
    return {section:m.si,bar:m.bi,i:m.seg||0,a,t:m.t,spb}
  })
  rows.forEach((r,i) => { r.z = rows[i+1]?.a ?? beat+count })
  return rows
}

export function timeline(form,tempo) {
  if (!form) return []
  if (form.page || form.next) {
    const map = barsOf(form)
    let beat = 0
    return practiceChart(form).bars.flatMap((b,k) => {
      const {section,bar} = map.of(k)
      const first = beat, count = countedBeats(b.m), unit = b.len/count
      beat += count
      return b.chords.map((c,i) =>
        ({section,bar,i,a:first+c.t/unit,z:first+(c.t+c.d)/unit}))
    })
  }
  const band = globalThis.IntervalBand
  if (band) return positions(band.mods.arranger.arrange(band.buildSong(form,{tempo:tempo||form.tempo}),
    {ending:false,realtime:true,engine:'v2'}))
  // On a cold load the page can open before the players arrive.
  let start = 0
  return form.sections.flatMap((s,section) => {
    const meter = s.meter || form.meter || '4/4'
    const n = +meter.split('/')[0] / (/^(6|12)\/8$/.test(meter) ? 3 : 1)
    return Array.from({length:s.bars},(_,bar) => {
      const count = s.chords?.[bar]?.length || 1, base = start
      start += n
      return Array.from({length:count},(_,i) => ({section,bar,i,a:base+n*i/count,z:base+n*(i+1)/count}))
    }).flat()
  })
}

// Preserve the original backing where it agrees with the new band. If
// the two bands split a bar differently, play the chart's exact changes
// with the same bass and keys used for a scale track.
export function practiceScore(form, tempo, arrange) {
  if (form.page) return scaleScore(form,tempo)
  const arr = arrange(form,tempo)
  if (!form.next) return arr
  const chart = practiceChart(form), seconds = t => t/T*60/tempo
  let k = 0
  for (const b of chart.bars) for (const x of b.chords) {
    const mark = arr.marks[k++]
    if (!mark || Math.abs(mark.t-seconds(b.at+x.t)) > 1e-5) return scaleScore(form,tempo)
  }
  return k===arr.marks.length && Math.abs(arr.length-seconds(chart.len))<1e-5 ? arr : scaleScore(form,tempo)
}

// Its explicit chord tones include extensions the older alphabet cannot spell.
export function scaleScore(form, tempo) {
  const chart = practiceChart(form), map = barsOf(form), spb = 60/tempo, events = [], marks = []
  for (const [bar,b] of chart.bars.entries()) for (const [seg,x] of b.chords.entries()) {
    const t = (b.at+x.t)/T*spb, d = x.d/T*spb, c = x.c
    const beatsPerBar = countedBeats(b.m), secPerBeat = b.len/T*spb/beatsPerBar
    const { section:si, bar:bi } = map.of(bar)
    marks.push({t,si,bi,bar,seg,beatsPerBar,secPerBeat})
    if (c.nc) continue
    const tones = {bass:c.bass??c.root,tones:c.tones.map(v=>v.pc)}
    for (const note of stack(tones,t,d)) {
      const inst = note.kind==='bass' ? 'bass' : 'keys', n = note.midi
      events.push({t:note.t,inst,k:'on',n,v:note.level},{t:t+d-.02,t0:note.t,inst,k:'off',n})
    }
  }
  return {chartOnly:true,events,marks,length:chart.len/T*spb,beatsPerBar:marks[0].beatsPerBar,secPerBeat:marks[0].secPerBeat}
}

// Hard bars starts each excerpt with a rest. Here a loop may be entirely
// inside one long chord. Bring its ringing notes to the first beat and keep
// their real releases. A previous note's short tail is not a new attack.
function carry(events,from) {
  if (!from) return events
  const id = (e,t) => [e.inst,e.s??e.n,t].join()
  const held = new Set(events.filter(e=>e.t0<from && e.t>from+.06).map(e=>id(e,e.t0)))
  if (!held.size) return events
  return events.map(e => {
    if (e.t<from && held.has(id(e,e.t))) return {...e,t:from}
    if (e.t0<from && held.has(id(e,e.t0))) return {...e,t0:from}
    return e
  })
}

export function cut(arr,win) {
  const rows = positions(arr)
  const a = win?.a ?? 0, z = win?.z ?? rows.at(-1).z
  const at = beat => rows.findLast(r=>r.a<=beat)
  const sec = beat => { const r=at(beat); return r.t+(beat-r.a)*r.spb }
  const from = sec(a), to = sec(z), secPerBeat = at(a).spb
  const {events,length} = slice({...arr,events:carry(arr.events,from),secPerBeat:1},from,to)
  const marks = [at(a),...rows.filter(r=>r.a>a && r.a<z)].map(r =>
    ({t:Math.max(0,r.t-from),si:r.section,bi:r.bar,seg:r.i}))
  const beatAt = t => {
    const r = rows.findLast(r=>r.t<=from+t)
    return r.a+(from+t-r.t)/r.spb
  }
  const plan = {events,length,marks,secPerBeat,beatsPerBar:arr.beatsPerBar,
    barSec:arr.beatsPerBar*secPerBeat,countIn:0,hits:[]}
  return {plan,beatAt}
}

export function transport(P,{form,tempo,frame}) {
  let run = null, voice = null, offset = 0
  function quiet() {
    if (!voice) return
    const {tone,volume} = voice, t = tone.context.currentTime
    volume.gain.setTargetAtTime(0,t,.012)
    tone.stop(t+.08)
    voice = null
  }
  function guide(p) {
    if (run && voice?.midi===p.midi) return
    quiet()
    P.open_()
    const ctx = sound.context(), t = ctx.currentTime
    const tone = ctx.createOscillator(), volume = ctx.createGain()
    tone.type = 'triangle'
    tone.frequency.value = 440*2**((p.midi-69)/12)
    volume.gain.setValueAtTime(0,t)
    volume.gain.linearRampToValueAtTime(.12,t+.018)
    tone.connect(volume).connect(sound.desk())
    voice = {tone,volume,midi:p.midi}
    tone.onended = () => { if (voice?.tone===tone) voice = null; volume.disconnect() }
    tone.start()
    if (!run) {
      volume.gain.setTargetAtTime(0,t+.65,.16)
      tone.stop(t+1.5)
    }
  }
  function stop() {
    quiet()
    if (!run) return
    run = null
    if (P.rhythm.on==='line') P.rhythm.stop()
    P.restoreBand?.()
  }
  async function play(win) {
    stop()
    P.open_()
    const token = run = {}
    const band = await import('../bands.js')
    if (token!==run) return false
    // All exercises borrow the first band's transport, even over a scale.
    const app = band.use(null)
    if (!await app.open() || token!==run) {
      if (token===run) stop()
      return false
    }
    const source = typeof form==='function' ? form() : form
    const bpm = tempo || source?.bpm || source?.tempo
    const arr = practiceScore(source,bpm,song => app.score({...song,tempo:bpm}))
    const song = arr.chartOnly ? null : source
    const {plan,beatAt} = cut(arr,win)
    // Always transpose the original performance, including releases. A new
    // key takes effect at the seam and reaches the chart when it is heard.
    const round = cycle => ({...plan,round:cycle,offset,events:!offset ? plan.events :
      plan.events.map(e=>e.n==null ? e : {...e,n:e.n+offset})})
    const tick = q => {
      if (run!==token) return
      if (!q) { stop(); P.redraw(); return }
      frame(beatAt(q.beat*q.plan.secPerBeat),q.plan.offset)
    }
    const ok = await P.rhythm.play('line',round,bpm,tick,song)
    if (!ok && token===run) stop()
    return ok && token===run
  }
  return {play,stop,guide,quiet,key:semitones=>{ offset=semitones },get playing(){return !!run}}
}
