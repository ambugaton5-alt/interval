import {serveStatic, launch} from './cdp.mjs'
import fs from 'node:fs'
const css = process.argv[2] ? fs.readFileSync(process.argv[2],'utf8') : ''; const tag = process.argv[3]||'x'
const site = await serveStatic(process.cwd()); const chrome = await launch({width:412,height:749})
const init = th => `try{localStorage.setItem('interval.tour.v1','done');localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'${th}'}))}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`
try {
  for (const [w,h,th] of [[412,749,'dark'],[375,667,'light']]) {
    const p = await chrome.page(site.url+`index.html?b=${w}#/practice/find-note?level=1&today=1`,{width:w,height:h,mobile:true,init:init(th)})
    await p.sleep(2600)
    if (css) { await p.eval(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(css)};document.head.appendChild(s)})()`); await p.sleep(300) }
    await p.shot(`dev/project/audit/claude-dec12/run3/bt-${tag}-${w}-${th}-top.png`)
    await p.eval(`document.querySelector('main.iv-main').scrollTop=9999`); await p.sleep(300)
    await p.shot(`dev/project/audit/claude-dec12/run3/bt-${tag}-${w}-${th}-bottom.png`)
    // tab order: first 10 focus stops
    const order=[]; for(let i=0;i<14;i++){ await p.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9}); await p.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9}); await p.sleep(60); order.push(await p.eval(`(()=>{const e=document.activeElement;return (e.innerText||e.getAttribute('aria-label')||e.tagName).trim().split('\\n')[0].slice(0,18)+'@'+Math.round(e.getBoundingClientRect().top)})()`)) }
    console.log(w, th, order.join(' | '))
    await p.close()
  }
} finally { await chrome.close(); site.close() }
