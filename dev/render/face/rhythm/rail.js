import {clay} from './clay.js'
import {layout, edit} from './score.js'

function node(parent,tag,cls,text) {
  const el=document.createElement(tag)
  el.className=cls
  if(text!=null) el.textContent=text
  parent.append(el)
  return el
}
function place(el,x) {
  el.style.left=(x*100)+'%'
  return el
}
const arrows = {up:'M12 20V4 M5 11L12 4 19 11',down:'M12 4V20 M5 13L12 20 19 13'}
const symbol = {
  Mute:'M5 5L19 19 M5 19L19 5', Accent:'M5 6L19 12 5 18',
  Hit:'M12 9A3 3 0 1 0 12 15A3 3 0 1 0 12 9'
}
function glyph(el,kind,dir) {
  const d=kind==='Mute' ? symbol.Mute : arrows[dir] || symbol[kind] || symbol.Hit
  el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>')
}

// Isolated surface. Display as many times as needed. The owner holds the score,
// undo stack and transport. frame() accepts fractional elapsed counted beats.
export function rail(host,doc,{night=false,tool=()=> 'Toggle',onEdit,pass=0}={}) {
  host.replaceChildren()
  const model=layout(doc,pass), {lanes,counts,groups,beats}=model
  const root=node(host,'div','rhythm-rail')
  root.style.setProperty('--blue',clay(night?'e6dcc6':'efe8d8',night))
  root.style.setProperty('--red',clay(night?'3aa377':'2f9d6c',night))
  root.style.setProperty('--bead',clay(night?'f2e6d3':'302a24',night))
  if(lanes.length>=3) root.classList.add('compact')
  if(lanes.some(l=>l.name.length>9)) root.classList.add('wide')
  const staff=node(root,'div','staff')
  const gap=Math.min(...lanes.flatMap(l=>l.slots.map((s,i)=>(l.slots[i+1]?.x??1)-s.x)))
  staff.style.setProperty('--size','min('+ Math.max(1,gap*84) +'cqw, '+(lanes.length>2?2.45:3.5)+'em)')
  staff.style.minWidth=Math.ceil(36/Math.max(.015,gap))+'px'
  let start=0
  for(const length of groups) {
    const group=place(node(staff,'div','group'),start/beats)
    group.style.width=length/beats*100+'%'
    start+=length
  }
  for(let i=1;i<doc.bars;i++) place(node(staff,'div','barline'),i/doc.bars)
  for(const c of counts) {
    place(node(staff,'div','count'+(c.beat%1?' sub':''),c.text),c.x)
  }
  const cursor=node(staff,'div','cursor')
  node(cursor,'div','bead')
  cursor.hidden=true
  const targets=[]
  const legend=new Set()
  lanes.forEach(({name,slots},row)=>{
    const line=node(staff,'div','line')
    node(line,'div','part',name)
    for(const [i,s] of slots.entries()){
      const {x,hit,kind,at}=s
      const key=place(node(line,'button','stroke '+kind),x)
      key.type='button'
      const label=[name,at,kind,hit?.dir&&!['Down','Up'].includes(kind)?hit.dir:''].join(' ').trim()
      key.setAttribute('aria-label',label)
      key.title=label
      key.disabled=!onEdit || !s.editable
      if(s.editable && onEdit) key.onclick=()=>onEdit(edit(doc,row,at,tool()),row,at)
      if(kind==='Tie'||kind==='Hold'){
        const span=(x-(slots[i-1]?.x??(slots.at(-1).x-1)))*100
        const bridge=place(node(line,'div','bridge '+kind),x)
        bridge.style.width=span+'%'
      }
      const chord=hit?.marks?.find(m=>m.startsWith('chord:'))
      if(chord) node(key,'span','chord',chord.slice(6))
      if(hit?.marks?.includes('pickup')&&!slots[i-1]?.hit?.marks?.includes('pickup')) node(key,'span','chord','Pickup')
      if(hit&&!['Hold','Tie'].includes(kind)) glyph(key,kind,hit.dir)
      legend.add(kind)
      targets.push({key,beat:x*beats,sounds:!!hit&&!hit.miss,click:lanes[row].voice==='click'})
    }
  })
  const notes={Accent:'Accent',Ghost:'Ghost stroke',Mute:'Muted stroke',Rest:'Rest',Tie:'Tie',Hold:'Let ring',Miss:'Miss'}
  const footer=node(root,'div','legend')
  for(const kind of Object.keys(notes)) if(legend.has(kind)){
    const item=node(footer,'span','sample '+kind)
    node(item,'i','')
    item.append(notes[kind])
  }
  if(lanes.some((_,i)=>doc.rules.some(r=>r.lane===i))) node(footer,'span','','Repeating part · view only')
  const stepped=matchMedia('(prefers-reduced-motion: reduce)').matches
  function frame(beat,plan) {
    cursor.hidden=beat==null
    if(beat!=null){
      const t=stepped ? counts.findLast(c=>c.x<=beat/beats)?.x||0 : beat/beats
      place(cursor,t)
      cursor.style.setProperty('--jump',stepped ? 0 : Math.abs(Math.sin(Math.PI*beat)))
      if(root.scrollWidth>root.clientWidth) root.scrollLeft=staff.offsetLeft+staff.offsetWidth*t-root.clientWidth*.38
    }
    for(const {key,beat:onset,sounds,click} of targets) {
      const silent=!!(click && plan?.thin && !plan.events.some(e=>e.inst==='click' && Math.abs(e.t/plan.secPerBeat-onset)<1e-6))
      key.classList.toggle('silent',silent)
      const dt=(beat-onset)*(plan?.secPerBeat||1)
      key.classList.toggle('lit',beat!=null && !silent && sounds && dt>=0 && dt<.15)
    }
  }
  return {frame,model}
}
