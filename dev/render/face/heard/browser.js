// In the preview's console, await (await import('./browser.js')).check()
export async function check(){
  const get=id=>document.getElementById(id)
  const choose=(id,value)=>{
    get(id).value=value
    get(id).dispatchEvent(new Event('change'))
  }
  const menu=get('ideas'), first=menu.value
  await document.fonts.ready
  const fit=()=>{
    if(document.documentElement.scrollWidth>innerWidth) throw Error('Overflow')
    for(const el of document.querySelectorAll('.chord b, .chord span')){
      if(el.scrollWidth>el.clientWidth+1 || parseFloat(getComputedStyle(el).fontSize)<innerHeight*.016)
        throw Error('Chord crowded '+el.textContent+' '+getComputedStyle(el).fontSize)
    }
  }
  let rejected=false
  document.querySelector('.chord b').style.fontSize='1px'
  try{fit()}catch{rejected=true}
  if(!rejected) throw Error('Missed unreadable type')
  let n=0
  for(const option of menu.options){
    choose('ideas',option.value)
    for(const btn of get('choices').children){
      btn.click()
      try{fit()}catch(error){throw Error(option.value+' '+btn.textContent+' '+error.message)}
      ++n
    }
  }
  choose('ideas',first)
  return n+' leading examples fit. Planted small print rejected.'
}
