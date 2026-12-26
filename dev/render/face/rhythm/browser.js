// In the preview's console, await (await import('./browser.js')).check()
export async function check(){
  const $=id=>document.getElementById(id)
  const pick=(id,value)=>{
    $(id).value=value
    $(id).dispatchEvent(new Event('change'))
  }
  function verify(ok,detail){if(!ok)throw Error(detail)}
  function bounds(){
    const strokes=[...document.querySelectorAll('.line')].map(row=>[...row.querySelectorAll('button')])
    for(const row of strokes){
      let right=0
      for(const el of row){
        const r=el.getBoundingClientRect()
        verify(r.left>=right-1 && r.right<innerWidth && r.width>28,'Crowded stroke '+el.title)
        right=r.right
      }
    }
    verify($('actions').getBoundingClientRect().bottom<=innerHeight,'Controls below fold')
    verify(document.documentElement.scrollWidth<=innerWidth,'Horizontal overflow')
    verify(!document.querySelector('.Rest.lit'),'Lit rest')
  }
  await document.fonts.ready
  let rejected=0,tests=0
  const target=document.querySelector('.stroke')
  target.style.left='-100%'
  try {bounds()}catch{rejected++}
  target.style.removeProperty('left')
  verify(rejected===1,'Missed bad position')
  for(const option of $('example').options){
    if(option.value==='draft') continue
    pick('example',option.value)
    const n=$('state').hidden?1:$('state').options.length
    for(let i=0;i<n;i++){
      if(i) pick('state',i)
      try{bounds()}catch(e){throw Error(option.value+'/'+i+' '+e.message)}
      verify($('answer').hidden && $('answer').textContent.length>5,'Answer')
      $('show').click()
      verify(!$('answer').hidden,'Reveal')
      $('show').click()
      ++tests
    }
  }
  pick('example','syncopation')
  const first=()=>document.querySelector('.stroke')
  first().click()
  verify(first().classList.contains('Rest'),'Rest')
  $('undo').click()
  verify(first().classList.contains('Down'),'Undo')
  return tests+' views, edit and undo passed. Planted overflow rejected.'
}
