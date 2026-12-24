// Prints visible controls (data-k, name) per route at phone size. Read-only.
import {serveStatic, launch} from './cdp.mjs'
const site = await serveStatic(process.cwd()); const chrome = await launch({width:412,height:749})
const routes = process.argv.slice(2)
try { for (const [i,route] of routes.entries()) {
  const p = await chrome.page(site.url+'index.html?p='+i+'#/'+route,{width:412,height:749,mobile:true,
    init:`try{localStorage.setItem('interval.tour.v1','done')}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`})
  await p.sleep(2500)
  console.log('##',route, JSON.stringify(await p.eval(`(()=>{const v=e=>{const r=e.getBoundingClientRect();return r.width&&r.height}
   return {lang:document.documentElement.lang, landmarks:[...document.querySelectorAll('main,nav,header,[role=main],[role=navigation],[role=banner]')].map(e=>e.tagName+(e.getAttribute('aria-label')?':'+e.getAttribute('aria-label'):'')),
   skip:!!document.querySelector('a[href^="#main"],.skip-link,[class*=skip]'),
   ctl:[...document.querySelectorAll('.iv-place:not([hidden]) [data-k]')].filter(v).map(e=>e.dataset.k+'='+(e.getAttribute('aria-label')||e.innerText||'').trim().replace(/\\s+/g,' ').slice(0,30)).slice(0,40)}})()`)))
  await p.close() } } finally { await chrome.close(); site.close() }
