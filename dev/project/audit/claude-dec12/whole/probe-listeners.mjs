// Count window and document listeners by type after each visit to a route. Read-only.
import {serveStatic, launch} from '../cdp.mjs'
const site = await serveStatic(process.cwd()), chrome = await launch({width: 1366, height: 768})
const X = process.env.ROUTE || 'practice/find-note?level=1'
try {
  const p = await chrome.page('about:blank', {init: `try{localStorage.setItem('interval.tour.v1','done')}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`})
  await p.send('DOMDebugger.enable').catch(()=>{})
  const count = async (expr) => { const {result} = await p.send('Runtime.evaluate', {expression: expr}); const {listeners} = await p.send('DOMDebugger.getEventListeners', {objectId: result.objectId}); const by = {}; for (const l of listeners) by[l.type] = (by[l.type]||0)+1; return by }
  await p.goto(site.url + 'index.html?k=1#/stand'); await p.sleep(2000)
  const snaps = []
  for (let i = 0; i < 4; i++) {
    await p.eval(`location.hash='#/${X}'`); await p.sleep(1500); await p.eval(`location.hash='#/stand'`); await p.sleep(1000)
    snaps.push({w: await count('window'), d: await count('document')})
  }
  const a = snaps[0], b = snaps[3]
  for (const k of ['w', 'd']) for (const t of new Set([...Object.keys(a[k]), ...Object.keys(b[k])])) if ((b[k][t]||0) !== (a[k][t]||0)) console.log(k, t, a[k][t]||0, '→', b[k][t]||0)
  console.log('done', p.errors.slice(0,3))
} finally { await chrome.close(); site.close() }
