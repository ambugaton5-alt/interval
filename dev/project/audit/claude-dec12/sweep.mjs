// Every drill, every level, one phone size per process: where the stage and its controls land
// against the visible bottom of the page (the tab bar on an upright phone), before any answer.
// Measures only: fresh temporary profile, no microphone, nothing written to the site.
//
//   node sweep.mjs <out.jsonl> <WxH> [theme]        (cwd = the site root to serve)
//   ROUTES=find-note:2,triads:1  limits the run;  SHOTS=<dir> also saves a PNG per page.
import {serveStatic, launch} from './cdp.mjs'
import fs from 'node:fs'
import path from 'node:path'

export const LEVELS = {
  'find-note': 6, build: 6, shapes: 7, arpeggios: 6, triads: 6, caged: 6, changes: 6, strum: 7, 'keep-time': 6,
  'hear-rhythm': 6, 'fade-carry': 4, picking: 4, 'hear-degree': 6, 'hear-interval': 5, 'hear-chords': 5,
  'play-back': 5, land: 4, 'call-answer': 4,
}
const out = process.argv[2], [w, h] = (process.argv[3] || '412x749').split('x').map(Number), th = process.argv[4] || 'light'
const routes = process.env.ROUTES
  ? process.env.ROUTES.split(',').map(r => r.split(':')).map(([id, lv]) => [id, +lv])
  : Object.entries(LEVELS).flatMap(([id, n]) => Array.from({length: n}, (_, i) => [id, i + 1]))
const shots = process.env.SHOTS
if (shots) fs.mkdirSync(shots, {recursive: true})
fs.mkdirSync(path.dirname(path.resolve(out)), {recursive: true})

const init = `try{localStorage.setItem('interval.tour.v1','done');localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'${th}'}))}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`
export const measure = `(()=>{
  const R=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)]};
  const seen=e=>{if(!e||!e.isConnected)return false;const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false;const b=e.getBoundingClientRect();return b.width>1&&b.height>1};
  const nav=document.querySelector('nav[aria-label=Places]'), main=document.querySelector('main.iv-main');
  const nb=nav&&seen(nav)?nav.getBoundingClientRect():null;
  const bar=nb&&nb.top>innerHeight/2&&nb.width>innerWidth/2;
  const vb=Math.round(Math.min(main?main.getBoundingClientRect().bottom:innerHeight, bar?nb.top:innerHeight, innerHeight));
  const vr=Math.round(innerWidth), vl=nb&&!bar&&nb.left<innerWidth/2?Math.round(nb.right):0;
  const view=document.querySelector('.iv-practice.iv-x3'), stage=view&&view.querySelector('.iv-x3-stage');
  let sc=stage; while(sc&&sc!==document.documentElement){const s=getComputedStyle(sc);if(/(auto|scroll)/.test(s.overflowY)&&sc.scrollHeight>sc.clientHeight+1)break;sc=sc.parentElement}
  const scr=sc&&sc!==document.documentElement?sc:document.scrollingElement;
  const ctl=view?[...view.querySelectorAll('button,a[href],input,select,[role=button],[role=slider],[tabindex="0"]')].filter(seen).map(e=>({
    k:e.getAttribute('data-k')||'', t:(e.getAttribute('aria-label')||e.textContent||'').trim().replace(/\\s+/g,' ').slice(0,28),
    r:R(e), off:!!e.disabled||e.getAttribute('aria-disabled')==='true', st:!!(stage&&stage.contains(e)), set:!!e.closest('.px-opts,.px-grips,.px-picker'), c:(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className||'').toString().slice(0,60)})):[];
  const necks=view?[...view.querySelectorAll('.iv-pr-neck,.iv-board,.fb-host,svg.iv-neck,canvas')].filter(seen).map(e=>({c:(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className||e.tagName).toString().slice(0,40),r:R(e)})):[];
  return {vb,vl,vr,bar,stage:stage&&seen(stage)?R(stage):null,scroll:scr?[Math.round(scr.scrollTop),scr.scrollHeight,scr.clientHeight]:null,
    ox:document.documentElement.scrollWidth-innerWidth, sox:scr?scr.scrollWidth-scr.clientWidth:0, ctl, necks,
    prompt:(view&&view.querySelector('.iv-pr-prompt,.iv-x3-stage h2,.iv-x3-stage h3')||{}).textContent||'', kids:stage?[...stage.children].map(c=>c.className).join(' | ').slice(0,200):''}
})()`

// Prefer a wrong key; else Show me; else the Done button under a neck.
const answer = `(()=>{const st=document.querySelector('.iv-x3-stage');if(!st||!st.querySelector('.iv-pr-q'))return '';
  const keys=[...st.querySelectorAll('.iv-pr-note,.iv-pr-choices button,[data-k^="pr-d-"],[data-k^="pr-iv-"],[data-k^="pr-c-"]')].filter(b=>!b.disabled&&b.offsetParent);
  const pick=keys[0]||st.querySelector('[data-k=pr-showme]')||st.querySelector('[data-k=pr-done]');if(!pick)return '';pick.click();return pick.getAttribute('data-k')||pick.textContent.trim()})()`
const after = `(()=>{const m=${measure};const r=s=>{const e=document.querySelector(s);if(!e||!e.offsetParent)return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)]};
  const head=document.querySelector('.iv-x3-levels')||document.querySelector('.iv-x3-head');
  return {vb:m.vb,scroll:m.scroll,ox:m.ox,fb:r('.iv-x3-stage .iv-pr-fb'),next:r('[data-k=pr-next]'),keys:r('.iv-x3-stage .iv-pr-notes')||r('.iv-x3-stage .iv-pr-choices'),neck:r('.iv-x3-stage .iv-pr-neck'),prompt:r('.iv-x3-stage .iv-pr-prompt'),top:head?Math.round(head.getBoundingClientRect().bottom):0}})()`

if (import.meta.url === new URL('file:///' + path.resolve(process.argv[1]).replace(/\\/g, '/')).href) {
  const site = await serveStatic(process.cwd()); const chrome = await launch({width: w, height: h})
  const fd = fs.openSync(out, 'w')
  try {
    for (const [id, lv] of routes) {
      const p = await chrome.page(site.url + `index.html?b=${w}${h}${id}${lv}#/practice/${id}?level=${lv}&today=1`, {width: w, height: h, mobile: w < 900 && h < 900, init})
      let rec = {id, lv, w, h, th}
      try {
        await p.wait(`(()=>{const s=document.querySelector('.iv-practice.iv-x3 .iv-x3-stage');return s&&s.children.length>0})()`, {timeout: 12000})
        await p.sleep(2200)
        Object.assign(rec, await p.eval(measure))
        if (process.env.ANSWER) {   // a wrong or shown answer, then where the explanation and Next land
          rec.tapped = await p.eval(answer)
          if (rec.tapped) { await p.sleep(1300); rec.after = await p.eval(after); if (shots) await p.shot(`${shots}/${id}-${lv}-${w}x${h}-${th}-after.png`) }
        }
        if (shots) await p.shot(`${shots}/${id}-${lv}-${w}x${h}-${th}.png`)
      } catch (e) { rec.error = String(e.message || e) }
      rec.errors = p.errors.slice(0, 4)
      fs.writeSync(fd, JSON.stringify(rec) + '\n')
      await p.close()
    }
  } finally { fs.closeSync(fd); await chrome.close(); site.close() }
}
