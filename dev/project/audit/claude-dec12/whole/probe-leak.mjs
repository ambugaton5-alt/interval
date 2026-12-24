// Which route keeps listeners and nodes after it is left? Read-only probe: stand -> X -> stand, four times per X.
import {serveStatic, launch} from '../cdp.mjs'
const site = await serveStatic(process.argv[2] || process.cwd()), chrome = await launch({width: 1366, height: 768})
const X = (process.env.ROUTES || 'practice,library,library/B03,fretboard,fretboard/shapes,jam,practice/find-note?level=1,practice/today').split(',')
try {
  for (const x of X) {
    const p = await chrome.page('about:blank', {init: `try{localStorage.setItem('interval.tour.v1','done')}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`})
    await p.send('Performance.enable')
    const m = async () => { await p.send('HeapProfiler.collectGarbage').catch(()=>{}); await p.sleep(300); const o = Object.fromEntries((await p.send('Performance.getMetrics')).metrics.map(k => [k.name, k.value])); return [o.JSEventListeners, o.Nodes, Math.round(o.JSHeapUsedSize/1024)] }
    await p.goto(site.url + 'index.html?l=' + encodeURIComponent(x) + '#/stand'); await p.sleep(2000)
    await p.eval(`location.hash='#/${x}'`); await p.sleep(1500); await p.eval(`location.hash='#/stand'`); await p.sleep(1200)
    const a = await m()
    for (let i = 0; i < 4; i++) { await p.eval(`location.hash='#/${x}'`); await p.sleep(1300); await p.eval(`location.hash='#/stand'`); await p.sleep(1000) }
    // SETTLE ms: wait past the lit layer's 60 s grace, then change the page once so its sweep runs
    if (process.env.SETTLE) { await p.sleep(+process.env.SETTLE); await p.eval(`location.hash='#/library'`); await p.sleep(1200); await p.eval(`location.hash='#/stand'`); await p.sleep(1200) }
    const b = await m()
    console.log(x.padEnd(28), 'per visit: listeners', ((b[0]-a[0])/4).toFixed(1), 'nodes', ((b[1]-a[1])/4).toFixed(0), 'heapKB', ((b[2]-a[2])/4).toFixed(0), p.errors.length ? 'ERR ' + p.errors[0] : '')
    await p.close()
  }
} finally { await chrome.close(); site.close() }
