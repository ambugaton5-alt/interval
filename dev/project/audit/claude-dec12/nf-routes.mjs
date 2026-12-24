// Drill answer areas against the visible bottom on phones, several drills, day and night. Optional --css <file> injection.
import {serveStatic, launch} from './cdp.mjs'
import fs from 'node:fs'
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i+1] : null }
const css = arg('--css') ? fs.readFileSync(arg('--css'),'utf8') : ''; const tag = arg('--tag') || 'x'
const sizes = [[412,749],[375,667],[360,640],[390,844]]
const routes = ['find-note?level=1&today=1','find-note?level=2&today=1','find-note?level=3&today=1','find-note?level=1','hear-degree?level=1&today=1','land?today=1']
const site = await serveStatic(process.cwd()); const chrome = await launch({width:412,height:749})
const init = th => `try{localStorage.setItem('interval.tour.v1','done');localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'${th}'}))}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`
const out = []; let n = 0
try {
  for (const th of ['light','dark']) for (const [w,h] of sizes) for (const r of routes) {
    if (th==='dark' && !(w===412 && /level=1&today/.test(r))) continue
    const p = await chrome.page(site.url+`index.html?r=${n++}#/practice/${r}`,{width:w,height:h,mobile:true,init:init(th)})
    await p.sleep(2600)
    if (css) { await p.eval(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(css)};document.head.appendChild(s)})()`); await p.sleep(400) }
    const m = await p.eval(`(()=>{const main=document.querySelector('main.iv-main').getBoundingClientRect();const nav=document.querySelector('nav[aria-label=Places]').getBoundingClientRect();
      const vis=Math.min(main.bottom,nav.top>innerHeight/2?nav.top:innerHeight)
      const q=document.querySelector('.iv-place:not([hidden]) .iv-x3-stage');if(!q)return {err:'no stage'}
      const area=q.querySelector('.iv-pr-notes,.iv-pr-choices');const btns=[...q.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().height>0&&!b.closest('.iv-pr-foot'))
      const last=area||btns[btns.length-1];const ar=last?last.getBoundingClientRect():null
      const prompt=q.querySelector('.iv-pr-prompt,.iv-h');const line=document.querySelector('.iv-place:not([hidden]) .iv-x3-line')
      const sc=document.scrollingElement
      return {vis:Math.round(vis),answerTop:ar&&Math.round(ar.top),answerBot:ar&&Math.round(ar.bottom),kind:area?area.className:'buttons:'+btns.length,prompt:prompt&&prompt.innerText.slice(0,40),
        lineTop:line&&Math.round(line.getBoundingClientRect().top),ox:sc.scrollWidth>innerWidth||document.querySelector('main.iv-main').scrollWidth>document.querySelector('main.iv-main').clientWidth}})()`)
    const ok = m.answerBot!=null && m.answerBot <= m.vis
    out.push({th,w,h,r,ok,...m}); console.log(th, w+'x'+h, r.padEnd(28), ok?'FIT ':'MISS', JSON.stringify(m))
    if (w===412||w===360) await p.shot(`dev/project/audit/claude-dec12/run3/rt-${tag}-${th}-${w}-${r.replace(/[?&=]/g,'_')}.png`)
    await p.close()
  }
  fs.writeFileSync(`dev/project/audit/claude-dec12/run3/rt-${tag}.json`, JSON.stringify(out,null,1))
} finally { await chrome.close(); site.close() }
