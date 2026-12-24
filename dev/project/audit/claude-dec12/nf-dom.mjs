import {serveStatic, launch} from './cdp.mjs'
const site = await serveStatic(process.cwd()); const chrome = await launch({width:412,height:749})
const init = `try{localStorage.setItem('interval.tour.v1','done')}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`
try {
  const p = await chrome.page(site.url+'index.html?q=1#/practice/find-note?level=1&today=1',{width:412,height:749,mobile:true,init})
  await p.sleep(2600)
  console.log(await p.eval(`(()=>{const pr=document.querySelector('.iv-place:not([hidden]) .iv-practice.iv-x3');
   const out=[];const walk=(e,d)=>{if(d>5)return;const r=e.getBoundingClientRect();const cs=getComputedStyle(e);
     out.push('  '.repeat(d)+e.tagName.toLowerCase()+'.'+[...e.classList].join('.')+' ['+Math.round(r.top)+'+'+Math.round(r.height)+'] '+cs.display+(cs.overflowY!=='visible'?' oy:'+cs.overflowY:'')+' '+(e.children.length?'':e.innerText.trim().slice(0,30)));
     if(e.matches('.iv-x3-levels,svg,.iv-pr-neck svg'))return;for(const c of e.children)walk(c,d+1)};
   walk(pr,0);let s=pr;const sc=[];while(s){const cs=getComputedStyle(s);if(/auto|scroll/.test(cs.overflowY))sc.push(s.tagName+'.'+[...s.classList].join('.')+' h'+s.clientHeight+' sh'+s.scrollHeight);s=s.parentElement}
   return out.join('\\n')+'\\nSCROLLERS '+sc.join(' / ')+'\\nPARENT '+getComputedStyle(pr).display})()`))
} finally { await chrome.close(); site.close() }
