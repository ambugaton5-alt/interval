// Note Finder after an answer: where the keys, feedback and Next land against the tab bar.
// node nf-answer.mjs <out-dir> [css-file] [tag]   (run with cwd = the site root to serve)
import {serveStatic, launch} from './cdp.mjs'
import fs from 'node:fs'
const out = process.argv[2]; const css = process.argv[3] && process.argv[3] !== '-' ? fs.readFileSync(process.argv[3],'utf8') : ''; const tag = process.argv[4]||'x'
fs.mkdirSync(out,{recursive:true})
const site = await serveStatic(process.cwd()); const chrome = await launch({width:412,height:749})
const init = th => `try{localStorage.setItem('interval.tour.v1','done');localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'${th}'}))}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`
const sizes = (process.env.SIZES||'412x749,375x667,360x640,390x844,808x325,1366x768').split(',').map(s=>s.split('x').map(Number))
const routes = (process.env.ROUTES||'find-note?level=1,find-note?level=2,hear-degree?level=1').split(',')
const measure = `(()=>{const vb=(()=>{const n=document.querySelector('nav[aria-label=Places]');const m=document.querySelector('main.iv-main');const mb=m.getBoundingClientRect().bottom;const nt=n&&n.getBoundingClientRect().top>innerHeight/2?n.getBoundingClientRect().top:innerHeight;return Math.round(Math.min(mb,nt,innerHeight))})();
 const r=s=>{const e=document.querySelector(s);if(!e||!e.offsetParent&&getComputedStyle(e).position!=='fixed')return null;const b=e.getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom)]};
 const ox=document.documentElement.scrollWidth-innerWidth;
 return {vb,keys:r('.iv-x3-stage .iv-pr-notes')||r('.iv-x3-stage .iv-pr-choices'),fb:r('.iv-pr-fb'),both:r('.iv-x3-both'),next:r('[data-k=pr-next]'),ox}})()`
try {
  for (const route of routes) for (const [w,h] of sizes) for (const th of (process.env.THEMES||'light').split(',')) {
    const p = await chrome.page(site.url+`index.html?b=${w}${h}#/practice/${route}&today=1`,{width:w,height:h,mobile:w<700,init:init(th)})
    await p.sleep(2600)
    if (css) { await p.eval(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(css)};document.head.appendChild(s)})()`); await p.sleep(300) }
    const before = await p.eval(measure)
    if (process.env.BEFORE) await p.shot(`${out}/${tag}-${route.replace(/[^a-z0-9]+/gi,"-")}-${w}x${h}-${th}-before.png`)
    // tap a wrong answer: a note key that is not the right one (the first key unless it is right), or the first choice
    const tapped = await p.eval(`(()=>{const ks=[...document.querySelectorAll('.iv-x3-stage .iv-pr-note, .iv-x3-stage .iv-pr-choices button')];if(!ks.length)return 'none';
      const pick=ks.find(k=>!/is-right/.test(k.className))||ks[0];pick.click();return pick.textContent})()`)
    await p.sleep(1200)
    // a wrong first guess may need a second tap if it was right by chance: just measure
    const after = await p.eval(measure)
    const name = `${tag}-${route.replace(/[^a-z0-9]+/gi,'-')}-${w}x${h}-${th}`
    await p.shot(`${out}/${name}.png`)
    const fit = after.next ? (after.next[1] <= after.vb ? 'FIT' : `MISS by ${after.next[1]-after.vb}`) : 'no next'
    console.log(name, 'tap', tapped, '| before keys', JSON.stringify(before.keys), 'vb', before.vb, '| after', JSON.stringify(after), fit)
    await p.close()
  }
} finally { await chrome.close(); site.close() }
