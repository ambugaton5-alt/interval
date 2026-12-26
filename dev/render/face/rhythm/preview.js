import {examples} from './examples.js'
import {pulseFigures,fromPulse} from './pulse.js'
import {rail} from './rail.js'
import {blank,voices} from './score.js'
import {createPlayer} from './play.js'

const G=globalThis.IntervalGroove, $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
const figures=pulseFigures(await (await fetch('/content-text.json')).json())
const menu=$('example'), message=document.querySelector('output')
for(const [label,items] of [['Words',examples],['Lessons',figures]]){
  const group=document.createElement('optgroup')
  group.label=label
  items.forEach(({title,id})=>group.append(new Option(title,id)))
  menu.append(group)
}
menu.add(new Option('Your rhythm','draft'))
for(const n of [1,2,3,4]) {
  for(const id of ['division','per','bars']) $(id).add(new Option(n,n))
}
for(const meter of Object.keys(G.METERS)) $('meter').add(new Option(meter,meter))
$('add').add(new Option('Add part',''))
for(const [id,name] of Object.entries(voices)) if(id!=='bass'){
  for(const field of ['voice','add']) $(field).add(new Option(name,id))
}
$('per').value=2
const history=[], drafts=new Map()
let view,doc,night=params.has('night'),tool='Toggle',playing=false,current,lesson,example
const player=createPlayer((beat,plan)=>view.frame(beat,plan))
function stop(){
  playing=false
  player.stop()
  view?.frame(null)
  $('play').textContent='Play'
  $('play').classList.remove('running')
}
async function play(){
  playing=true
  message.textContent=''
  $('play').classList.add('running')
  $('play').textContent='Stop'
  try {await player.play(doc)}
  catch {stop();message.textContent='Recording unavailable. Your rhythm is still here.'}
}
function choose(id,index=0){
  stop()
  if(current) drafts.set(current,doc)
  menu.value=id
  history.length=0
  message.textContent=''
  lesson=figures.find(b=>b.id===id)
  example=examples.find(b=>b.id===id)
  current=id+'/'+index
  doc=drafts.get(current) || (lesson?fromPulse(lesson,index):example?.doc) || blank('4/4',2)
  const state=lesson?.states[index]
  $('state').hidden=!lesson
  if(lesson){
    $('state').setAttribute('aria-label',lesson.stateLabel||'Grouping')
    $('state').replaceChildren(...lesson.states.map((s,i)=>new Option(s.label,i)))
    $('state').value=index
  }
  $('question').textContent=example?.question || lesson?.predict?.q ||
    (lesson ? 'What changes when you try the other version?' : 'Your rhythm')
  $('show').hidden=!lesson&&!example
  $('show').textContent='Answer'
  $('show').setAttribute('aria-expanded','false')
  $('answer').hidden=true
  $('answer').textContent=example?.answer || [lesson?.predict?.a,state?.listen&&('Listen for '+state.listen.trim())].filter(Boolean).join(' ')
  $('picture').setAttribute('aria-label',state?.alt||lesson?.alt||example?.title||'Your rhythm')
  setTool('Toggle')
  draw()
}
function setTool(value){
  tool=value
  for(const el of $('palette').children) el.setAttribute('aria-pressed',el.textContent===value)
}
for(const name of ['Toggle','Down','Up','Hit','Accent','Ghost','Mute','Miss','Tie','Hold','Rest']){
  const el=document.createElement('button')
  el.textContent=name
  el.onclick=()=>setTool(name)
  $('palette').append(el)
}
function draw(){
  document.documentElement.classList.toggle('night',night)
  $('theme').textContent=night?'Paper':'Night'
  $('undo').disabled=!history.length
  const bpm=$('bpm')
  $('speed').hidden=lesson?.tempo===false
  $('speed').firstElementChild.textContent=lesson?.tempoWord||'Tempo'
  bpm.min=lesson?.min||30
  bpm.max=lesson?.max||300
  bpm.value=Math.round((doc.tempo||90)/scale())
  $('signature').textContent=[doc.meter.name,doc.meter.groups?.join(' + '),doc.feel?.swing?.amount?'Swing':''].filter(Boolean).join('   ·   ')
  const original=!!(example||lesson) && JSON.stringify(doc)===JSON.stringify(lesson?fromPulse(lesson,+$('state').value):example.doc)
  $('restore').hidden=original||(!example&&!lesson)
  $('lesson').hidden=!example&&!lesson
  $('show').textContent=original?($('answer').hidden?'Answer':'Hide answer'):'Original answer'
  $('division').value=doc.lanes[0].div
  $('division').disabled=!!lesson
  $('swing').value=(doc.feel?.swing?.amount||0)*100
  $('add').disabled=doc.lanes.length>=6
  view=rail($('picture'),doc,{night,tool:()=>tool,onEdit:change})
}
function scale(){return lesson?doc.meter.scale/doc.lanes[0].div:1}
function change(next,row,at){
  history.push(doc)
  doc=next
  const resume=playing
  stop()
  draw()
  if(at) {
    const i=view.model.lanes[row].slots.findIndex(s=>s.at===at)
    $('picture').querySelectorAll('.line')[row].querySelectorAll('button')[i]?.focus({preventScroll:true})
  }
  if(resume) play()
}
$('restore').onclick=()=>change(lesson?fromPulse(lesson,+$('state').value):example.doc)
$('undo').onclick=()=>{
  if(history.length){
    stop()
    doc=history.pop()
    draw()
  }
}
$('show').onclick=()=>{
  const open=$('answer').hidden
  $('answer').hidden=!open
  $('show').textContent=open?'Hide answer':$('restore').hidden?'Answer':'Original answer'
  $('show').setAttribute('aria-expanded',open)
}
$('theme').onclick=()=>{night=!night;draw()}
menu.onchange=()=>choose(menu.value)
$('state').onchange=()=>choose(menu.value,+$('state').value)
$('bpm').onchange=event=>{
  const el=event.target
  const tempo=Math.min(+el.max,Math.max(+el.min,+el.value))*scale()
  change({...doc,tempo})
}
$('play').onclick=()=>playing?stop():play()
$('edit').hidden=true
$('change').onclick=()=>{
  $('edit').hidden=!$('edit').hidden
  if($('edit').hidden) setTool('Toggle')
  $('change').setAttribute('aria-expanded',!$('edit').hidden)
}
$('add').onchange=event=>{
  const lane={voice:event.target.value,div:doc.lanes[0].div,hits:[]}
  change({...doc,lanes:[...doc.lanes,lane]})
  event.target.selectedIndex=0
}
$('division').onchange=event=>change({...doc,lanes:doc.lanes.map(l=>({...l,div:+event.target.value}))})
$('swing').onchange=event=>change({...doc,feel:{...doc.feel,swing:{unit:8,amount:+event.target.value/100}}})
$('create').onclick=()=>{$('new').returnValue='';$('new').showModal()}
$('meter').onchange=()=>{$('per').value=G.meterOf($('meter').value).sub || (G.meterOf($('meter').value).unit===8 ? 1 : 2)}
function draft(score){
  if(current==='draft/0') return change(score)
  drafts.set('draft/0',score)
  choose('draft')
}
$('new').onclose=()=>{
  if($('new').returnValue==='new'){
    draft(blank($('meter').value,+$('per').value,$('voice').value,+$('bars').value))
    if($('edit').hidden) $('change').click()
  }
}
$('save').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(G.serialize(doc),null,2)],{type:'application/json'}))
  a.download='rhythm.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),500)
}
$('file').onchange=async event=>{
  try{
    const score=JSON.parse(await event.target.files[0].text())
    if(score.v!==1||!score.lanes?.length||!(score.bars>0&&score.bars<=16)||
       !(score.meter?.beats>0&&score.meter.beats<=32)||score.lanes.some(l=>!(l.div>0&&l.div<=32))) throw Error()
    G.plan(score)
    draft(G.serialize(score))
  } catch{message.textContent='Couldn’t open this rhythm. Your current rhythm is still here.'}
  event.target.value=''
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey&&e.key==='z'&&e.target.tagName!=='INPUT'){e.preventDefault();$('undo').click()}
  if(e.key==='Escape') stop()
})
const initial=params.get('example')
choose([...examples,...figures].some(x=>x.id===initial)?initial:'syncopation')
