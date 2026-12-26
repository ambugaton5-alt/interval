// Preview adapter. Two instruments may use the same string at the same time.
// Decode Interval's public single-note takes, never a song or a microphone.
const cache=new Map()
async function get(url,decode) {
  if (!cache.has(url)) {
    const read=fetch(url).then(r=>{
      if (!r.ok) throw Error('Could not load '+url)
      return decode(r)
    }).catch(e=>{ cache.delete(url); throw e })
    cache.set(url,read)
  }
  return cache.get(url)
}

async function sample(ctx,note) {
  const bank=note.kind==='bass'?'bass-hd':'acoustic-hd'
  const data=await get('/inst/'+bank+'.json',r=>r.json())
  const choices=data.zones.filter(z=>z.vlo<=.7 && z.vhi>.7 && !z.rr)
  const cost=z=>Math.abs(z.root-note.midi)+(note.string && z.str!==Math.max(0,6-note.string)?4:0)
  const z=choices.sort((a,b)=>cost(a)-cost(b))[0]
  const url='/inst/'+data.parts[z.part].file
  const part=await get(url,async r=>new OfflineAudioContext(1,1,data.sr).decodeAudioData(await r.arrayBuffer()))
  const rate=2**((note.midi-z.root+(z.tune||0)/100)/12)
  const x=part.getChannelData(0).subarray(z.start,z.start+z.len)
  const length=Math.ceil((note.d+.16)*data.sr*rate)
  const buffer=ctx.createBuffer(1,length,data.sr), out=buffer.getChannelData(0)
  out.set(x.subarray(0,length))
  // A high fretted note can die before the last chord. Sustain the middle of
  // the *same* take with overlapping, whole-period copies. Just one attack.
  if (note.kind==='finger' && note.d>1.3) {
    const period=data.sr/(440*2**((note.midi-69)/12)/rate)
    const span=Math.round(Math.min(x.length*.32,data.sr*.36*rate)/period)*period
    const hop=Math.round(span), begin=Math.min(Math.floor(x.length*.23),Math.floor(.45*data.sr*rate))
    for (let i=begin+hop;i<length;i++) {
      const j=(i-begin)%hop, mix=.5-.5*Math.cos(Math.PI*j/hop)
      out[i]=x[begin+hop+j]*(1-mix)+x[begin+j]*mix
    }
  }
  let energy=0,peak=0
  for (let i=0;i<Math.min(out.length,data.sr*.32*rate);i++) {
    peak=Math.max(peak,Math.abs(out[i]))
    energy+=out[i]**2
  }
  const rms=Math.sqrt(energy/Math.min(out.length,data.sr*.32*rate))
  return {buffer,rate,gain:note.level*Math.min(.064/rms,.55/peak)}
}

// Shared by real-time playback and the offline proof.
export async function prepare(ctx,score) {
  const notes=await Promise.all(score.map(n=>sample(ctx,n)))
  return (output,start)=>{
    const sources=notes.map(({buffer,rate,gain},i)=>{
      const n=score[i], at=start+n.t, end=at+n.d
      const voice=ctx.createBufferSource(), mix=ctx.createGain()
      voice.buffer=buffer
      voice.playbackRate.value=rate
      mix.gain.setValueAtTime(gain,at)
      mix.gain.setTargetAtTime(0,end,.023)
      voice.connect(mix).connect(output)
      voice.start(at)
      voice.stop(end+.15)
      return voice
    })
    return ()=>sources.forEach(v=>v.stop())
  }
}
export const duration=score=>Math.max(...score.map(n=>n.t+n.d))+.16
export function player(update,failed) {
  let audio,turn,request
  function stop(){
    if (!turn) return
    const t=turn
    turn=null
    cancelAnimationFrame(request)
    if(t.bus) {
      t.bus.gain.setTargetAtTime(0,audio.currentTime,.004)
      setTimeout(()=>{t.cancel(); t.bus.disconnect()},32)
    }
    update(null)
  }
  async function play(score,action) {
    stop()
    const current=turn={}
    update(action,-1)
    try {
      audio??=new AudioContext({sampleRate:48000})
      const [run]=await Promise.all([prepare(audio,score),audio.resume()])
      if(current!==turn) return
      const start=audio.currentTime+.055, length=duration(score)
      current.bus=audio.createGain()
      current.bus.connect(audio.destination)
      current.cancel=run(current.bus,start)
      function frame(){
        if(current!==turn) return
        const t=(audio.getOutputTimestamp?.().contextTime || audio.currentTime)-start
        if(t>=length) return stop()
        update(action,t)
        request=requestAnimationFrame(frame)
      }
      frame()
    } catch(e) {
      if(current!==turn) return
      stop()
      failed(e.message)
    }
  }
  return {play,stop}
}
