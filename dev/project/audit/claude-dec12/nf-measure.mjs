// Note Finder layout at phone sizes: block stack above the answer keys. Read-only unless --css given.
import {serveStatic, launch} from './cdp.mjs'
import fs from 'node:fs'
const cssArg = process.argv.indexOf('--css'); const css = cssArg>0 ? fs.readFileSync(process.argv[cssArg+1],'utf8') : ''
const tag = process.argv.includes('--tag') ? process.argv[process.argv.indexOf('--tag')+1] : 'before'
const sizes = [[412,749,true],[375,667,true],[390,844,true],[360,640,true],[808,325,true],[1366,768,false]]
const levels = (process.argv.includes('--levels') ? [1,2,3] : [1])
const site = await serveStatic(process.cwd()); const chrome = await launch({width:412,height:749})
const init = th => `try{localStorage.setItem('interval.tour.v1','done');localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'${th}'}))}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`
const out = []
try {
  for (const [w,h,mobile] of sizes) for (const lv of levels) {
    const p = await chrome.page(site.url+`index.html?s=${w}${lv}#/practice/find-note?level=${lv}&today=1`,{width:w,height:h,mobile,init:init('light')})
    await p.sleep(2600)
    if (css) { await p.eval(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(css)};document.head.appendChild(s)})()`); await p.sleep(400) }
    const m = await p.eval(`(()=>{const R=e=>{const r=e.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),Math.round(r.height)]}
      const nav=document.querySelector('nav[aria-label=Places]');const nr=nav&&getComputedStyle(nav).display!=="none"?nav.getBoundingClientRect():null;const mainB=document.querySelector("main.iv-main")?.getBoundingClientRect().bottom||innerHeight;const navTop=Math.min(mainB,innerHeight,(nr&&nr.top>innerHeight/2)?nr.top:innerHeight)
      const place=document.querySelector('.iv-place:not([hidden])')
      const keys=[...place.querySelectorAll('button')].filter(b=>/^[A-G][♭♯]?( ?\\/ ?[A-G][♭♯]?)?$/.test(b.innerText.trim())&&b.getBoundingClientRect().width)
      const kr=keys.map(b=>b.getBoundingClientRect())
      // stack: walk from first key up to place and list ancestors' siblings
      const blocks=[];let k=keys[0];
      const chain=[];for(let x=k;x&&x!==place;x=x.parentElement)chain.push(x)
      for(const x of chain){const par=x.parentElement;if(!par)continue;for(const s of par.children){if(s===x)break;const r=s.getBoundingClientRect();if(r.height>0)blocks.push({cls:(s.className||s.tagName).toString().slice(0,60),tag:s.tagName,top:Math.round(r.top),h:Math.round(r.height),txt:s.innerText.trim().slice(0,50).replace(/\\n/g,' | ')})}}
      const sc=document.scrollingElement
      return {navTop:Math.round(navTop),n:keys.length,keysTop:Math.round(Math.min(...kr.map(r=>r.top))),keysBot:Math.round(Math.max(...kr.map(r=>r.bottom))),keyH:Math.round(kr[0]?.height||0),keyW:Math.round(Math.min(...kr.map(r=>r.width))),
        hidden:kr.filter(r=>r.bottom>navTop+0.5).length, scroll:sc.scrollHeight-innerHeight, overflowX:sc.scrollWidth>innerWidth, blocks:blocks.sort((a,b)=>a.top-b.top)}})()`)
    out.push({w,h,lv,...m}); console.log(w+'x'+h, 'L'+lv, 'keys', m.n, m.keysTop+'-'+m.keysBot, 'nav', m.navTop, 'hidden', m.hidden, 'keyH', m.keyH, 'keyW', m.keyW, 'scroll', m.scroll, 'ox', m.overflowX)
    await p.shot(`dev/project/audit/claude-dec12/run3/nf-${tag}-${w}x${h}-L${lv}.png`)
    await p.close()
  }
  fs.writeFileSync(`dev/project/audit/claude-dec12/run3/nf-${tag}.json`, JSON.stringify(out,null,1))
} finally { await chrome.close(); site.close() }
