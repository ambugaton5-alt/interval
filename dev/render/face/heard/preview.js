const {ideas,missing}=await (await fetch('./heard.json')).json()
const topics={harmony:'Harmony',melody:'Melody',form:'Song form',rhythm:'Rhythm'}
const $=id=>document.getElementById(id)
const query=new URLSearchParams(location.search)
let idea
function put(parent,tag,text,cls=''){
  const el=document.createElement(tag)
  if(text) el.textContent=text
  el.className=cls
  parent.append(el)
  return el
}
for(const [id,name] of Object.entries(topics)){
  const group=put($('ideas'),'optgroup')
  group.label=name
  for(const item of ideas.filter(t=>t.topic===id)) group.append(new Option(item.idea,item.id))
  const section=put($('gaps'),'div')
  put(section,'h3',name)
  for(const item of missing.filter(t=>t.topic===id)) put(section,'p',item.idea)
}

// Function stock is the page's (ideas.css): blue home, violet away, pink tension. A chord outside this vocabulary stays
// on neutral stock. The numeral always carries the exact written detail.
function stock(numeral){
  const degree=numeral.match(/^[♯♭]?[iIvV]+/)[0]
  if(['I','i','iii','vi','♭III'].includes(degree)) return 'for_home'
  if(['ii','IV','iv','♭VI'].includes(degree)) return 'for_away'
  if(['V','vii','♭VII'].includes(degree)) return 'for_tension'
  return ''
}
function address(e){
  if(e.sectionIndex!==e.endSectionIndex)
    return e.section+' · Bar '+e.bar+' to '+e.endSection+' · Bar '+e.endBar
  return e.section+(e.bar===e.endBar?' · Bar '+e.bar:' · Bars '+e.bar+'–'+e.endBar)
}
function display(index){
  const e=idea.examples[index]
  for(const [i,el] of Array.from($('choices').children).entries())
    el.setAttribute('aria-pressed',index===i)
  $('more').value=index<3?'':index
  document.querySelector('h1').textContent=e.song
  const mode=e.mode.replace(/[A-Z]/g,m=>' '+m.toLowerCase()).replace(/^(dorian|phrygian|lydian|mixolydian|locrian)/,s=>s[0].toUpperCase()+s.slice(1))
  $('location').textContent=e.key+' '+mode+'    ·    '+e.metre+'    ·    '+e.tempo+' bpm'
  const full=e.songBar===e.bar && e.sectionIndex===e.endSectionIndex?'':'   ·   Song bar'+
    (e.chords.length===1?' '+e.songBar:'s '+e.songBar+'–'+(e.songBar+e.chords.length-1))
  $('range').textContent=address(e)+full
  $('listen').textContent=e.listen
  const chart=$('chart')
  chart.replaceChildren()
  chart.style.setProperty('--columns',Math.min(e.chords.length,e.chords.length>8?8:4))
  chart.className=e.chords.length>8?'dense':''
  e.chords.forEach((bar,i)=>{
    const cell=put(chart,'div','','cell')
    put(cell,'small',String(e.songBar+i))
    for (const [j,chord] of bar.entries()){
      const degree=e.numerals[i][j]
      const part=put(cell,'div','','chord '+stock(degree))
      put(part,'b',chord)
      if(e.chords.length<=8) put(part,'span',degree)
      else part.title=degree
    }
    if(bar.length>1) cell.classList.add('split')
  })
  fit()
}
function fit(){
  for(const el of document.querySelectorAll('.chord b,.chord span')){
    el.style.removeProperty('font-size')
    if(el.scrollWidth>el.clientWidth) el.style.fontSize=(parseFloat(getComputedStyle(el).fontSize)*el.clientWidth/el.scrollWidth*.97)+'px'
  }
}
function select(){
  idea=ideas.find(e=>e.id===$('ideas').value)
  $('choices').replaceChildren()
  for(const [i,e] of idea.examples.slice(0,3).entries()){
    const btn=put($('choices'),'button')
    put(btn,'b',e.song)
    put(btn,'span',e.section+' · Bar '+e.bar)
    btn.onclick=()=>display(i)
  }
  $('more').hidden=idea.examples.length<=3
  $('more').replaceChildren(new Option('Other examples',''))
  for(const [i,e] of idea.examples.entries()) if(i>=3) $('more').add(new Option(e.song,i))
  display(0)
}
function paper(night){
  document.documentElement.classList.toggle('night',night)
  $('theme').textContent=night?'Paper':'Night'
}
paper(query.has('night'))
$('theme').onclick=()=>paper(!document.documentElement.classList.contains('night'))
$('missing').onclick=()=>document.querySelector('dialog').showModal()
$('ideas').onchange=select
$('more').onchange=()=>display(+$('more').value)
$('ideas').value=ideas.some(t=>t.id===query.get('idea'))?query.get('idea'):'borrowed-chord'
select()
document.fonts.ready.then(fit)
window.addEventListener('resize',fit)
