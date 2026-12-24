import {serveStatic, launch} from './cdp.mjs'
const site = await serveStatic(process.cwd()); const chrome = await launch({width:412,height:749})
const init = `try{localStorage.setItem('interval.tour.v1','done')}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`
try { for (const route of process.argv.slice(2)) {
  const p = await chrome.page(site.url+`index.html#/practice/${route}&today=1`,{width:412,height:749,mobile:true,init})
  await p.sleep(2600)
  await p.eval(`(()=>{const ks=[...document.querySelectorAll('.iv-x3-stage .iv-pr-note, .iv-x3-stage .iv-pr-choices button')];(ks.find(k=>!/is-right/.test(k.className))||ks[0])?.click()})()`)
  await p.sleep(600)
  console.log(route, await p.eval(`[...document.querySelector('.iv-pr-q').children].map(e=>e.tagName+'.'+e.className.replace(/ /g,'.')+'['+[...e.children].map(c=>c.className.split(' ')[0]).join(',')+']').join('\\n  ')`))
  await p.close() } } finally { await chrome.close(); site.close() }
