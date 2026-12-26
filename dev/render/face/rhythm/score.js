import '../../../../groove.js'
const G = globalThis.IntervalGroove
export const voices = {
  strum: 'Strum', click: 'Click', 'drums.K': 'Kick', 'drums.S': 'Snare',
  'drums.H': 'Hi-hat', 'drums.O': 'Open hat', 'drums.T': 'Tom', 'drums.X': 'Rim',
  'drums.R': 'Ride', 'drums.C': 'Crash', bass: 'Bass',
  'drums.B': 'Ride bell', 'drums.Q': 'Tambourine', 'drums.Y': 'Shaker', 'drums.Z': 'Brushes', 'drums.L': 'Clap', 'drums.M': 'Mid tom', 'drums.F': 'Floor tom', 'drums.P': 'Pedal hat'
}
export function blank(meter, div, voice = 'strum', bars = 1) {
  const lane = {voice, div, hits:[]}
  return G.make({meter, bars, tempo:90, lanes:[lane]})
}

const position = (doc,h) => G.parseAt(h.at,doc.meter.beats)
function local(doc,lane,at) {
  const p=position(doc,{at})
  if(!lane.len) return p
  const [n,d=1]=Array.isArray(lane.len)?lane.len:String(lane.len).split('/').map(Number)
  const period=G.F(n,d)
  return G.fsub(p,G.fmul(period,G.F(Math.floor(G.fnum(p)/G.fnum(period)+1e-9))))
}
const has = (h,mark) => !!h?.marks?.includes(mark)
export function stroke(h) {
  if (!h) return 'Rest'
  if (has(h,'tie')) return 'Tie'
  if (has(h,'hold')) return 'Hold'
  if (h.miss) return 'Miss'
  if (has(h,'chuck') || has(h,'palm')) return 'Mute'
  if (has(h,'ghost') || h.ch==='g' || h.v < .36) return 'Ghost'
  if (has(h,'accent') || h.ch==='X' || h.v >= .9) return 'Accent'
  if (h.dir) return h.dir==='up' ? 'Up' : 'Down'
  return 'Hit'
}

// The caret addresses one exact fraction. Never quantise the other hits,
// overwrite a lane's rules, or write its repetitions back to the score.
export function edit(doc, row, at, tool = 'Toggle') {
  const next = G.serialize(doc), lane = next.lanes[row]
  const p = local(doc,lane,at)
  const i = lane.hits.findIndex(h => !G.fcmp(position(doc,h),p))
  const h = lane.hits[i], strum = lane.voice==='strum'
  if (tool==='Toggle') tool = h ? 'Rest' : strum && Math.round(G.fnum(p)*lane.div)%2 ? 'Up' : strum ? 'Down' : 'Hit'
  if (i>=0) lane.hits.splice(i,1)
  if (tool!=='Rest') {
    const marks = (h?.marks||[]).filter(m=>!['hold','tie','accent','ghost','palm','chuck','sub','medium'].includes(m))
    const quiet = ['Tie','Hold','Miss'].includes(tool)
    const v = quiet ? 0 : tool==='Accent' ? .96 : tool==='Ghost' ? .26 : tool==='Mute' ? .60 : .75
    const hit = {...h, at:G.formatAt(p,doc.meter.beats), v, marks}
    delete hit.miss
    if (quiet) hit.miss=true
    if (strum) {
      hit.dir=tool==='Up' ? 'up' : tool==='Down' ? 'down' : h?.dir || 'down'
      hit.ch=tool==='Mute' ? 'm' : quiet ? hit.dir==='up'?'=':'-' : hit.dir==='up' ? 'U' : 'D'
    } else hit.ch=tool==='Ghost' ? 'g' : tool==='Accent' ? 'X' : 'x'
    if (['Ghost','Accent','Tie','Hold','Mute'].includes(tool)) marks.push(tool==='Mute'?'chuck':tool.toLowerCase())
    lane.hits.push(hit)
    lane.hits.sort((a,b)=>G.fcmp(position(doc,a),position(doc,b)))
  }
  return next
}

// Printed positions are a projection through the same feel layer as playback.
// Generate the empty spaces as well. A different division cannot eat an attack.
export function layout(input, pass=0) {
  const doc=G.serialize(input), M=doc.meter, beats=M.beats*doc.bars, bpm=doc.tempo || 120
  const expanded=G.expand(doc,{pass}), spb=G.secPerBeat(M,bpm)
  function when(beat,voice) {
    return G.timeHits(doc,[{beat,voice,v:1}],{bpm})[0].t/spb
  }
  const pulse=doc.src?.kind==='pulse' ? doc.src : null
  const per=pulse ? pulse.counts.length/beats : Math.max(1,...doc.lanes.map(l=>l.div || 1))
  const names=G.counts(M,per)
  if (G.meterOf(M.name).sub===3 && per===3) {
    for(let i=0;i<names.length;i+=3){names[i+1]='&';names[i+2]='a'}
  }
  const counts=Array.from({length:Math.round(beats*per)},(_,i)=>{
    const beat=i/per, n=i%Math.round(M.beats*per)
    // A piece cut out of a longer bar keeps the numbers it had there.
    const count=M.barBeats && beat%1===0 ? String((M.countFrom+beat)%M.barBeats+1) : null
    const text=doc.says?.[i] ?? pulse?.counts[i] ?? count ?? (names.length===M.beats*per ? names[n] :
      i%per===0 ? String(Math.floor(beat%M.beats)+1) : '·')
    return {beat, text, x:when(beat,doc.lanes[0].voice)/beats}
  })
  const groups=[]
  if (pulse?.groups) groups.push(...pulse.groups.map(n=>n/per))
  else for(let b=0;b<doc.bars;b++) groups.push(...G.groupsOf(M))
  const lanes=doc.lanes.map((lane,row)=>{
    const div=lane.div||1, voice=lane.voice, slots=new Map()
    const put=(beat,at,hit)=>{
      if(beat<0 || beat>=beats) return
      const key=beat.toFixed(8), x=when(beat,voice)/beats
      const source=lane.hits.find(h=>!G.fcmp(position(doc,h),local(doc,lane,at)))
      slots.set(key,{beat,at,x,hit,kind:stroke(hit),editable:!lane.mute && (!hit || !!source) && !doc.rules.some(r=>r.lane===row)})
    }
    for(let i=0; i<beats*div; i++){
      const f=G.F(i,div)
      put(G.fnum(f),G.formatAt(f,M.beats))
    }
    for (const hit of expanded.filter(h=>h.lane===row)) {
      put(hit.beat,G.formatAt(hit.exact||G.parseAt(hit.beat,M.beats),M.beats),hit)
    }
    return {voice,name:lane.name||voices[voice]||voice,slots:[...slots.values()].sort((a,b)=>a.x-b.x)}
  })
  return {beats,counts,groups,lanes,per}
}
