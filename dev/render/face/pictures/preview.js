import {pictures,keys} from './index.js'
import {clay} from './clay.js'
import {createPlayer} from './listen.js'

// Load Face's relative sample paths from the app root.
const base=document.createElement('base')
base.href='/'
document.head.append(base)
const $=id=>document.getElementById(id)
const query=new URLSearchParams(location.search)
const sheet=$('sheet'), menu=$('idea'), tonic=$('key')
const notice=document.querySelector('output')
const hint='Point to a note for its string and fret. Press to hear it.'
const pigment={home:'c84327',tone:'2e57a0',change:'277653',aim:'a56309',ink:'48443e'}
const svgNS='http://www.w3.org/2000/svg'
let night=query.has('night'), picture,playing=false
const player=createPlayer(t=>{
  if(t===null){ idle();return }
  for(const el of sheet.querySelectorAll('button')){
    const n=active.find(p=>p.id===+el.dataset.id)
    el.classList.toggle('lit',!!n && t>=n.t && t<n.t+n.d)
  }
})
let active=[]
function idle(){
  playing=false
  $('play').textContent='Play'
  $('play').classList.remove('running')
  for(const el of sheet.querySelectorAll('.lit')) el.classList.remove('lit')
}
async function hear(notes){
  player.stop()
  active=notes
  playing=true
  $('play').textContent='Stop'
  $('play').classList.add('running')
  try { await player.play({play:notes}) }
  catch {idle();notice.textContent='Recording unavailable. The notes are still on the page.'}
}
function draw(){
  player.stop()
  picture=pictures[menu.value](tonic.value)
  document.documentElement.classList.toggle('night',night)
  $('theme').textContent=night?'Paper':'Night'
  document.querySelector('h1').textContent=picture.question
  document.querySelector('h2').textContent=picture.answer
  document.querySelector('p').textContent=picture.sentences.join(' ')
  notice.textContent=hint
  const svg=document.createElementNS(svgNS,'svg')
  svg.setAttribute('aria-hidden','true')
  sheet.replaceChildren(svg)
  for(const {x1,y1,x2,y2,role} of picture.lines){
    const line=document.createElementNS(svgNS,'line')
    for(const [k,v] of Object.entries({x1,y1,x2,y2})) line.setAttribute(k,v*100+'%')
    line.setAttribute('stroke','var(--'+(role==='quiet'?'rule':role)+')')
    line.setAttribute('stroke-width',role==='quiet'?'0.36cqh':'0.64cqh')
    svg.append(line)
  }
  function place(el,v,text,cls){
    el.className=cls
    el.style.left=v.x*100+'%'
    el.style.top=v.y*100+'%'
    el.textContent=text
    sheet.append(el)
  }
  for(const label of picture.labels) place(document.createElement('span'),label,label.text,'label '+label.role)
  for(const note of picture.pieces){
    const el=document.createElement('button'), n=picture.play.find(v=>v.id===note.id)
    place(el,note,note.name,'note'+(note.name.length>2?' long':''))
    el.style.setProperty('--clay',clay(pigment[note.role],night))
    el.dataset.id=note.id
    const where=note.name+' · String '+n.string+' · '+(n.fret?'Fret '+n.fret:'Open')
    el.setAttribute('aria-label',where)
    el.onpointerenter=el.onfocus=()=>{notice.textContent=where}
    el.onpointerleave=el.onblur=()=>{notice.textContent=hint}
    el.onclick=()=>hear([{...n,t:0,d:1.1}])
  }
}
for(const [id,f] of Object.entries(pictures)) menu.add(new Option(f().title,id))
for(const k of keys) tonic.add(new Option(k,k))
if(Object.hasOwn(pictures,query.get('idea'))) menu.value=query.get('idea')
if(keys.includes(query.get('key'))) tonic.value=query.get('key')
function conceal(){ $('answer').hidden=true; $('reveal').textContent='Answer'; $('reveal').setAttribute('aria-expanded','false') }
menu.onchange=()=>{conceal();draw()}
tonic.onchange=draw
function step(amount){menu.selectedIndex=(menu.selectedIndex+amount+menu.length)%menu.length;menu.onchange()}
$('back').onclick=()=>step(-1)
$('next').onclick=()=>step(1)
$('theme').onclick=()=>{night=!night;draw()}
$('play').onclick=()=>playing?player.stop():hear(picture.play)
$('reveal').onclick=()=>{
  if(!$('answer').hidden) return conceal()
  $('answer').hidden=false
  $('reveal').textContent='Hide answer'
  $('reveal').setAttribute('aria-expanded','true')
}
document.onkeydown=e=>{if(e.key==='Escape') player.stop()}
draw()
