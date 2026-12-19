// Why do menu items read as unlabeled? Read-only probe.
import {serveStatic, launch} from '../cdp.mjs'
const site = await serveStatic(process.cwd()), chrome = await launch({width: 1366, height: 768})
try {
  const p = await chrome.page('about:blank', {init: `localStorage.setItem('interval.tour.v1','done')`})
  for (const r of ['fretboard/keys', 'fretboard/modes', 'fretboard']) {
    await p.goto(site.url + 'index.html?u=' + r.length + '#/' + r); await p.sleep(2500)
    console.log(r, JSON.stringify(await p.eval(`[...document.querySelectorAll('[data-cf-capo],.ivsr-hear,.iv-menu-i')].slice(0,4).map(b=>{const r=b.getBoundingClientRect();let a=[];for(let e=b;e;e=e.parentElement){const c=getComputedStyle(e);if(c.display==='none'||c.visibility!=='visible'||c.contentVisibility!=='visible'||e.hidden||e.inert||(e.tagName==='DETAILS'&&!e.open)||e.getAttribute('aria-hidden')==='true')a.push(e.tagName+'.'+e.className.toString().slice(0,30)+' d='+c.display+' v='+c.visibility+' cv='+c.contentVisibility+' inert='+e.inert+' ah='+e.getAttribute('aria-hidden'))}return {k:b.dataset.k||b.className,txt:b.innerText,tc:b.textContent.trim().slice(0,30),al:b.getAttribute('aria-label'),r:[r.x|0,r.y|0,r.width|0,r.height|0],why:a.slice(0,3)}})`)))
  }
} finally { await chrome.close(); site.close() }
