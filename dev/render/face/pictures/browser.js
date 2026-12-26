// In the preview console, await (await import('/dev/render/face/pictures/browser.js')).check()
export async function check(){
  const $=id=>document.getElementById(id)
  const original=[$('idea').value,$('key').value]
  function select(id,value){$(id).value=value;$(id).dispatchEvent(new Event('change'))}
  function fit(){
    const paper=$('sheet').getBoundingClientRect()
    const boxes=[]
    for(const el of $('sheet').querySelectorAll('.note,.label')){
      const r=el.getBoundingClientRect()
      if(r.left<paper.left||r.top<paper.top||r.right>paper.right||r.bottom>paper.bottom)
        throw Error('Edge '+el.textContent)
      for(const b of boxes){
        if(r.left<b.right&&r.right>b.left&&r.bottom>b.top&&r.top<b.bottom)
          throw Error('Overlap '+el.textContent+' / '+b.name)
      }
      boxes.push({...r.toJSON(),name:el.textContent})
    }
    if(document.documentElement.scrollWidth>innerWidth || document.documentElement.scrollHeight>innerHeight+1)
      throw Error('Page overflow')
  }
  await document.fonts.ready
  const el=$('sheet').querySelector('.note')
  el.style.top='-10%'
  let rejected=false
  try{fit()}catch{rejected=true}
  if(!rejected) throw Error('Missed a displaced piece')
  let n=0
  for(const idea of $('idea').options){
    select('idea',idea.value)
    if(!$('answer').hidden) throw Error('Answer already visible')
    $('reveal').click()
    for(const key of $('key').options){
      select('key',key.value)
      try{fit()}catch(e){throw Error(idea.value+' in '+key.value+' '+e.message)}
      ++n
    }
  }
  select('idea',original[0])
  select('key',original[1])
  return n+' layouts passed. Planted displacement rejected.'
}
