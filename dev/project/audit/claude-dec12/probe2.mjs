// Dark-theme focus ring and Note Finder answer-key position at 412 x 749. Read-only.
import {serveStatic, launch} from './cdp.mjs'
const site = await serveStatic(process.cwd()); const chrome = await launch({width:412,height:749})
const init = th => `try{localStorage.setItem('interval.tour.v1','done');localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'${th}'}))}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`
try {
  const p = await chrome.page(site.url+'index.html?d=1#/stand',{width:412,height:749,mobile:true,init:init('dark')})
  await p.sleep(2500)
  for (let i=0;i<7;i++){ await p.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9}); await p.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9}); await p.sleep(150) }
  console.log('dark focus', JSON.stringify(await p.eval(`(()=>{const e=document.activeElement,cs=getComputedStyle(e);let bg='';for(let x=e;x;x=x.parentElement){const b=getComputedStyle(x).backgroundColor;if(!/rgba\\(0, 0, 0, 0\\)|transparent/.test(b)){bg=b;break}}return {k:e.dataset.k,outline:cs.outlineStyle+' '+cs.outlineWidth+' '+cs.outlineColor,offset:cs.outlineOffset,bg,bodyBg:getComputedStyle(document.body).backgroundColor}})()`)))
  await p.shot('dev/project/audit/claude-dec12/run2/dark-focus.png')
  await p.close()
  const q = await chrome.page(site.url+'index.html?n=1#/practice/find-note?level=1&today=1',{width:412,height:749,mobile:true,init:init('light')})
  await q.sleep(3000)
  console.log('note finder', JSON.stringify(await q.eval(`(()=>{const nav=document.querySelector('nav[aria-label=Places]').getBoundingClientRect();
    const keys=[...document.querySelectorAll('.iv-place:not([hidden]) button')].filter(b=>/^[A-G][♭♯]?$/.test(b.innerText.trim())&&b.getBoundingClientRect().width).map(b=>{const r=b.getBoundingClientRect();return b.innerText.trim()+':'+Math.round(r.top)+'-'+Math.round(r.bottom)});
    const q=[...document.querySelectorAll('h2,h3')].find(h=>/What note/.test(h.innerText));return {navTop:Math.round(nav.top),question:q&&Math.round(q.getBoundingClientRect().top),keys,scrollH:document.scrollingElement.scrollHeight}})()`)))
} finally { await chrome.close(); site.close() }
