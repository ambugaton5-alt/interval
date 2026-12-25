import {scale,keys,modes,standard,degree,mod,place,positions,study,score,picture,inside,colour,compare,pluck,glyph} from './index.js'
import {topics,address,listen} from './addresses.js'
import {read} from '../songs.js'
import {light} from './clay.js'
import {player} from './sound.js'

const $=id=>document.getElementById(id)
const node=(tag,cls='',text='')=>Object.assign(document.createElement(tag),{className:cls,textContent:text})
const button=(name,click,cls='')=>Object.assign(node('button',cls,name),{onclick:click})
const option=(id,name,value)=>$(id).add(new Option(name,value))
const tunings={'Standard':standard,'Drop D':[64,59,55,50,45,38],
  'D standard':[62,57,53,48,43,38],'Drop C':[62,57,53,48,43,36],
  'Seven strings':[...standard,35],'Eight strings':[...standard,35,30]}
const songs=new Map()
let detail=false, config={}, studyNow, route=address(location.hash), ear, phase, side, picked, heard, playing, timed
const show=()=>phase==='name'
const soundOnly=()=>$('help').value==='sound'
const full=()=>$('help').value==='all'
const arm=()=>ear?ear.target:studyNow.homes[side]?.target
const description=p=>'String '+p.string+' · fret '+p.fret
const home=()=>studyNow.homes[side??0]
const here=p=>ear && mod(p.midi)===mod(ear.target.midi)?ear.name:degree(home(),p.midi).name
const voice=player((action,t)=>{
  if(action!==playing) {
    playing=action
    $('listen').textContent=action?'Stop':phase==='ear'&&!heard?'Listen':'Replay'
    $('listen').classList.toggle('stop',!!action)
  }
  // Lighting follows the sound clock. Keep the chosen ending after a comparison.
  const end=.14+studyNow.lead.length*1.05
  const focus=action==='compare' && t>=end+1.34 ? 1-side : side
  const hit=action==='note'?0:action==='root'?1:action==='bass'?2+side:
    !ear && ['play','compare','move'].includes(action) && t>=0 ?
      t<end-1.05?0:t<end?1:side===null?null:2+focus:null
  const moved=action==='move' && t>=end+.55
  $('neck').classList.toggle('moving',moved)
  if(timed!==hit) {
    timed=hit
    for(const p of $('plate').querySelectorAll('.clay')) p.classList.toggle('live',+p.dataset.id===hit)
  }
},message=>{
  if(!show()) {
    side=picked=null
    phase='ear'
    heard=false
    render()
  }
  $('error').textContent=message+' · Try Listen again.'
})
function play(plan,action='play'){
  $('error').textContent=''
  const own=$('own').checked && !ear && ['play','compare','move','chord'].includes(action)
  voice.play(own?plan.filter(n=>n.kind!=='finger'):plan,action)
}
function replay(){
  if(!heard){ heard=true; render() }
  play(ear?ear.cue:score(studyNow,side))
}
function choose(i){
  detail=false
  side=i
  picked=null
  heard=true
  phase=show()?'name':'hand'
  render()
  replay()
}
function touch(p){
  if(!heard && !ear) {
    config={...config,string:p.string,fret:p.fret}
    reset()
  } else if(!show()){
    if(!heard || (!ear && side===null)) return
    picked=p
    phase='hand'
    render()
  }
  play([pluck(p,0,1.5)],'note')
}
function reveal(){
  if(!heard || (!ear && side===null)) return
  voice.stop()
  phase='name'
  render()
}
function reset(){
  detail=false
  voice.stop()
  studyNow=study(config)
  ear=route && route.kind!=='homes'?listen(studyNow,route,Math.floor(Math.random()*route.choices.length),Math.random()<.5):null
  phase='ear'
  heard=false
  picked=side=null
  $('error').textContent=''
  render()
}
function reverse(){
  if (!show() || ear) return
  play(compare(studyNow,side),'compare')
}
function resolve(){
  if (!show()) return
  if (ear) play(ear.extra,'extra')
  else play(score(studyNow,side,'move'),'move')
}
function describe(){
  const s=studyNow, h=home(), shown=show(), choice=side!==null
  $('title').textContent=ear?.title||'One note, two homes'
  $('byline').textContent=shown?(ear?'The sound':h.title+'  ·  '+h.degree.label+(h.degree.inScale?'':' outside')):phase==='hand'?'On the neck':'By ear'
  const p=picture(s,side??0)
  const say=(text,cls='')=>$('words').append(node('p',cls,text))
  const key=(name,fn,cls='')=>$('actions').append(button(name,fn,cls))
  const note=$('detail')
  $('words').replaceChildren()
  $('actions').replaceChildren()
  note.replaceChildren()
  const heading=document.querySelector('h1')
  if (shown && detail) {
    const {words,chords}=inside(s,side)
    heading.textContent=h.degree.name+' through the change'
    say(words)
    const shift=colour(s,side)
    if(shift) say(shift.words)
    for(const c of chords) key(c.name,()=>play(c.sound,'chord'))
    if(shift) key(shift.button,()=>play(shift.plan,'colour'))
    key('Back',()=>{detail=false;voice.stop();render()})
    note.append(node('p','',chords.map(c=>c.name+' · '+c.role).join('   /   ')))
  } else if (shown) {
    heading.textContent=ear?ear.answer:p.answer
    say(ear?ear.reason:p.sentences[0])
    if(!ear) {
      say(p.sentences[1])
      key('Bass alone',reverse)
      if(h.degree.n) key('Move to '+h.tonic,resolve)
      key('Other ending',()=>choose(1-side))
      key('Chords',()=>{detail=true;voice.stop();render()})
      note.append(node('p','',p.sentences[2]))
    } else {
      key(ear.action,resolve)
      key('Another',reset)
    }
  } else {
    heading.textContent=ear?(ear.kind==='chords'?'What gives it its colour?':'Can you sing it back?'):choice?'Find your home note.':'Where is home?'
    if(ear) say(ear.prompt)
    else if(choice) say('Find the bass you chose, in any octave. Try a fret, or play it on your guitar. Then uncover its name.')
    else {
      say((!soundOnly() && $('help').value!=='bare'?'Hold string '+s.note.string+' at fret '+s.note.fret+'. ':'')+'Let the chords change under one note. Sing the bass you expect to hear next.')
      say(heard?'Try either ending. You can change your mind.':'The last chord is missing.','soft')
      if(!heard && !soundOnly()) note.append(node('p','','Tap a string to change the held note.'))
    }
    if (heard && !ear) {
      for (const i of [0,1]) key('Ending '+(i+1),()=>choose(i),side===i?'selected':'')
    }
    if(heard && (choice||ear)) key('Name it',reveal,'primary')

  }
  $('guide').hidden=!!ear
  $('listen').textContent=playing?'Stop':!heard?'Listen':'Replay'
  $('where').textContent=soundOnly()&&!shown?'':shown?
    (ear?ear.name:here(s.note))+'  ·  '+description(ear?ear.target:s.note):
    picked?'Your fret  ·  '+description(picked):ear?'Find the sound':$('help').value==='bare'?'Hold the note':description(s.note)
  let message=''
  if(shown&&picked) {
    const same=mod(picked.midi)===mod(arm().midi)
    message='Your fret · '+here(picked)+(same?'  ·  '+(ear?'same note':'home'):'  ·  '+degree(h,picked.midi).label+' in '+h.title)
  } else if(shown && !ear) message=p.motion
  $('position').textContent=message
  $('keys').textContent='Space  · play or stop'+(!ear?'              1 / 2  · endings':'')+
    '              N  · name'+(shown&&!ear?'              B  · bass alone':'')+'              Esc  · stop'
}

function stamp(role,text,run,id,title) {
  const b=button(text,run,'clay '+role+(text.length>2?' long':''))
  b.dataset.id=id
  b.setAttribute('aria-label',title)
  return b
}
function ink(x,y,el){
  Object.assign(el.style,{left:x*100+'%',top:y*100+'%'})
  $('plate').append(el)
  return el
}
function draw(){
  const sheet=$('plate'), s=studyNow, named=show(), selected=side??0
  sheet.replaceChildren()
  sheet.hidden=!full()
  if(!full()) return
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 1000 400')
  svg.setAttribute('preserveAspectRatio','none')
  svg.setAttribute('aria-hidden','true')
  sheet.append(svg)
  function line(d,style){
    const e=document.createElementNS(svg.namespaceURI,'path')
    e.setAttribute('d',d)
    e.setAttribute('class',style)
    svg.append(e)
  }
  if (ear) {
    line('M275 196 H725','road')
    for(const [i,x,role,title,name,p] of [[0,.275,ear.role,'Anchor',ear.anchor,ear.origin],[1,.725,'change','By ear',ear.name,ear.target]]){
      ink(x,.75,node('span','label title',title))
      ink(x,.49,named?stamp(role,name,()=>touch(p),i,name):node('span','blank'))
    }
    return
  }
  const p=picture(s,selected)
  for (const l of p.lines) {
    const [a,b,c,d]=l.bend
    const xy=(x,y)=>x*1000+' '+y*400
    line('M'+xy(l.x1,l.y1)+' C'+xy(a,b)+' '+xy(c,d)+' '+xy(l.x2,l.y2),'road '+(side===l.side?'chosen':''))
  }
  for (const l of named?p.labels:p.covered) ink(l.x,l.y,node('span','label '+l.role,l.text))
  for(const q of p.pieces) {
    const title=q.id===0?'Held note':q.id===1?'Chord root':'Ending '+(q.side+1)
    const run=()=>{
      if(q.id===0) return play([pluck(s.note,0,1.6)],'note')
      if(q.id===1) return play([{kind:'bass',midi:q.midi,t:0,d:1.25,level:.58}],'root')
      choose(q.side)
    }
    const b=stamp(q.role,named?q.name:'',run,q.id,title+(named?' '+q.name:''))
    b.disabled=!named && (q.id===1 || (q.id>1&&!heard))
    if(q.side===side) b.classList.add('chosen')
    ink(q.x,q.y,b)
  }
}

// An index finger can land anywhere. Keep the nut, wound strings, double 12th
// and physical position in the same places through the reveal.
function neck() {
  const board=$('neck'), s=studyNow
  board.replaceChildren()
  board.hidden=soundOnly()
  if(board.hidden) return
  const n=s.tuning.length
  board.style.setProperty('--strings',n)
  board.style.setProperty('--frets',s.limit+1)
  const shown=show(), bare=$('help').value==='bare'&&!shown
  for(let f=0;f<=s.limit;f++){
    const col=node('div','wire'+(!f?' nut':''))
    col.style.gridColumn=f+1
    board.append(col)
    if (!bare) {
      const marker=node('span','number',f===0?'0':String(f))
      col.append(marker)
      if([3,5,7,9,12,15,17,19,21,24].includes(f)) col.classList.add(f%12?'single':'double')
    }
  }
  for(let i=1;i<=n;i++){
    const line=node('div','string'+(i>3?' wound':''))
    line.style.gridRow=i
    line.style.height=(.085+i*.023)+'em'
    board.append(line)
  }
  for(const p of positions(s.tuning,s.limit)) {
    const match=q=>q && p.string===q.string && p.fret===q.fret
    const marked=ear?shown&&match(ear.target):!bare&&match(s.note)
    const target=ear?ear.origin:arm()
    const role=marked?'change':shown&&match(target)?(ear?ear.role:'home'):!bare && match(picked)?'tone':''
    const cell=button('',()=>touch(p),'cell')
    cell.disabled=ear?!heard:heard && side===null
    cell.style.gridArea=p.string+' / '+(p.fret+1)
    cell.setAttribute('aria-label',description(p)+(shown?' · '+here(p):''))
    if(role) cell.append(node('span','clay '+role,shown?here(p):''))
    board.append(cell)
  }
}
function render(){
  document.body.classList.toggle('alone',soundOnly())
  document.body.classList.toggle('named',show())
  describe()
  draw()
  neck()
}

function theme(night){
  document.documentElement.classList.toggle('night',night)
  $('light').textContent=night?'Day':'Night'
  light(night)
}
$('light').onclick=()=>theme(!document.documentElement.classList.contains('night'))
$('help').onchange=render
$('listen').onclick=()=>playing?voice.stop():replay()
$('reset').onclick=reset
$('own').onchange=()=>{voice.stop();if(heard) replay()}
document.addEventListener('keydown',e=>{
  if($('options').parentNode.open || e.target.tagName==='SELECT' || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
  const k=e.key.toLowerCase()
  if(k===' ' && e.target.tagName!=='INPUT') { e.preventDefault(); $('listen').click() }
  if(k==='escape') { voice.stop(); if(detail){detail=false;render()} }
  if(k==='n') reveal()
  if(k==='b') reverse()
  if(!ear && heard && ['1','2'].includes(k)) choose(Number(k)-1)
})

for(const [label,hash] of topics) option('topic',label,hash)
for(const name of Object.keys(tunings)) option('tuning',name,name)
for(const name of keys) for(const id of ['key','other']) option(id,name,name)
for(const [id,[label]] of Object.entries(modes)) for(const box of ['mode','otherMode']) option(box,label,id)
$('other').add(new Option('Shared notes',''),0)
for(let f=0;f<=22;f++) option('fret',f,f)

function strings(){
  const keep=+$('string').value
  $('string').replaceChildren()
  tunings[$('tuning').value].forEach((_,i)=>option('string',i+1,i+1))
  $('string').value=Math.min(keep||3,$('string').options.length)
}
function update(){
  const fork=!$('topic').value
  $('source').hidden=$('second').hidden=$('finger').hidden=!fork
  $('moment').hidden=!$('song').value
  $('otherMode').hidden=!$('other').value
  const p=place(+$('string').value,+$('fret').value,tunings[$('tuning').value])
  $('pitch').textContent=degree(scale($('key').value,$('mode').value),p.midi).name
}
function moments(){
  const s=songs.get($('song').value)
  $('at').replaceChildren()
  if(s) s.events.forEach((e,i)=>{
    const section=s.sections?.[e.section]?.name??'Section '+(e.section+1)
    option('at',section+' · bar '+(e.bar+1)+' · '+(i?s.events[i-1].name+' → ':'')+e.name,i)
  })
}
function showOptions(){
  voice.stop()
  $('topic').value=ear?config.hash:''
  $('key').value=studyNow.homes[0].tonic
  $('mode').value=studyNow.homes[0].mode
  $('other').value=config.second?.key||''
  $('otherMode').value=config.second?.mode||'major'
  $('song').value=config.song?.id||''
  moments()
  $('at').value=config.pos??0
  $('tuning').value=config.tuningName||'Standard'
  strings()
  $('string').value=studyNow.note.string
  $('fret').value=studyNow.note.fret
  $('notice').textContent=''
  update()
  $('options').parentNode.showModal()
}
$('settings').onclick=showOptions
$('song').onchange=()=>{
  moments()
  const song=songs.get($('song').value)
  if(song) {
    $('key').value=glyph(song.key.tonic)
    $('mode').value=Object.hasOwn(modes,song.key.scale)?song.key.scale:'major'
    $('at').value=Math.min(1,song.events.length-1)
  }
}
$('tuning').onchange=strings
$('options').onchange=update
$('cancel').onclick=()=>$('options').parentNode.close()
$('options').onsubmit=e=>{
  e.preventDefault()
  const hash=$('topic').value, tuningName=$('tuning').value
  const next={key:$('key').value,mode:$('mode').value,hash,
    second:!hash && $('other').value?{key:$('other').value,mode:$('otherMode').value}:null,
    tuningName,tuning:tunings[tuningName],string:+$('string').value,fret:+$('fret').value,
    song:hash?null:songs.get($('song').value),pos:+$('at').value}
  try { study(next) } catch(err){ $('notice').textContent=err.message;return }
  config=next
  route=address(hash)
  $('options').parentNode.close()
  reset()
}
function addSong(s) {
  songs.set(s.id,s)
  option('song',s.title,s.id)
}
// Explicit handoff for an already-shaped Stage song. Copy just the chord
// window data. Neither a saved form nor an audio take crosses this boundary.
export function openSong(song,pos=0) {
  const s={id:'@open',title:'Open song',key:{...song.key},sections:song.sections.map(({name})=>({name})),
    events:song.events.map(({name,section,bar})=>({name,section,bar}))}
  if (!songs.has(s.id)) addSong(s)
  else songs.set(s.id,s)
  if (!Object.hasOwn(modes,s.key.scale)) {
    showOptions()
    $('song').value=s.id
    $('song').onchange()
    $('at').value=pos
    $('other').value=''
    update()
    $('notice').textContent='Choose a scale for this passage. Its original scale is unavailable here.'
    return
  }
  const next={...config,song:s,pos,key:glyph(s.key.tonic),mode:s.key.scale,second:null}
  study(next)
  config=next
  route=null
  reset()
}
async function library(){
  const params=new URLSearchParams(location.search)
  const data=await (await fetch('/app/tracks.json')).json()
  for(const raw of data.tracks){
    const s=read(raw)
    s.events=s.sections.flatMap((part,section)=>part.bars.flatMap((b,bar)=>b.map(c=>({...c,section,bar}))))
    addSong(s)
  }
  if(params.has('stage')){
    const stage=window.opener?.stage
    if(!stage?.song) throw RangeError('Open a song in Stage first.')
    openSong(stage.song,stage.state.pos??0)
  } else if(params.has('song')){
    const s=songs.get(params.get('song'))
    if(!s) throw RangeError('Song not found. Choose a song in Change study.')
    const next={...config,song:s,key:glyph(s.key.tonic),mode:s.key.scale,pos:Number(params.get('pos')??1)}
    study(next)
    config=next
    reset()
  }
}
function fromAddress(){
  const hash=location.hash
  route=address(hash)
  config={hash}
  reset()
  if(hash&&!route) $('error').textContent='This address needs the original exercise.'
  if(route?.kind==='degree'||route?.kind==='interval'||route?.kind==='chords'){
    if(!topics.some(t=>t[1]===hash)) option('topic','From the lesson',hash)
  }
}
theme(new URLSearchParams(location.search).has('night'))
fromAddress()
window.addEventListener('hashchange',fromAddress)
library().catch(e=>{ $('error').textContent=e.message })
