import {serveStatic, launch} from './cdp.mjs'
import fs from 'node:fs'
const css = fs.readFileSync(process.argv[2],'utf8'); const route = process.argv[3]
const site = await serveStatic(process.cwd()); const chrome = await launch({width:412,height:749})
const init = `try{localStorage.setItem('interval.tour.v1','done')}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`
try {
  const p = await chrome.page(site.url+'index.html?o=1#/practice/'+route,{width:412,height:749,mobile:true,init})
  await p.sleep(2600)
  await p.eval(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(css)};document.head.appendChild(s)})()`); await p.sleep(400)
  console.log(await p.eval(`(()=>{const m=document.querySelector('main.iv-main');const W=m.clientWidth;const o=[];
    for(const e of document.querySelectorAll('.iv-place:not([hidden]) .iv-practice *')){const r=e.getBoundingClientRect();if(r.right>W+1&&r.width>0){let inner=false;for(let x=e.parentElement;x&&x!==m;x=x.parentElement){const cs=getComputedStyle(x);if(cs.overflowX!=='visible'){inner=true;break}}if(!inner)o.push(e.tagName+'.'+[...e.classList].join('.')+' L'+Math.round(r.left)+' R'+Math.round(r.right)+' W'+Math.round(r.width))}}
    return 'main W '+W+' sw '+m.scrollWidth+'\\n'+o.slice(0,15).join('\\n')})()`))
} finally { await chrome.close(); site.close() }
