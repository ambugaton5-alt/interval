// Reads the header pulse chip (visible text and accessible name) and Stand's tempo chip,
// across in-app navigation in one session. Read-only, fresh profile.
import {serveStatic, launch} from './cdp.mjs'
const site = await serveStatic(process.cwd()); const chrome = await launch({width:412,height:749})
const read = `(()=>{const c=[...document.querySelectorAll('[data-k="pulse-chip"]')].find(e=>e.getBoundingClientRect().width);const s=document.querySelector('[data-k="stand-clip-tempo"]');
 return {hash:location.hash, chipText:c&&c.innerText.replace(/\\s+/g,' ').trim(), chipName:c&&c.getAttribute('aria-label'), standChip:s&&s.getBoundingClientRect().width?s.innerText.trim():null}})()`
try {
  for (const tour of ['cold','done']) {
    const p = await chrome.page(site.url+'index.html?t='+tour+'#/stand',{width:412,height:749,mobile:true,
      init:(tour==='done'?`try{localStorage.setItem('interval.tour.v1','done')}catch(e){};`:'')+`Object.defineProperty(navigator,'mediaDevices',{value:undefined})`})
    console.log('--', tour)
    for (const t of [300, 1500, 4000]) { await p.sleep(t); console.log(t, JSON.stringify(await p.eval(read))) }
    for (const r of ['practice','library','fretboard','jam','stand','practice/find-note?level=1&today=1','stand']) {
      await p.eval(`location.hash='#/${r}'`); await p.sleep(1500); console.log(JSON.stringify(await p.eval(read))) }
    await p.close()
  }
} finally { await chrome.close(); site.close() }
