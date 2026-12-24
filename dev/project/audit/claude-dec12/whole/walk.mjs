// Opus whole-app audit walk, 12 Dec 2026. Read-only: fresh Chrome profiles, static server with sw.js refused.
//   node dev/project/audit/claude-dec12/whole/walk.mjs <out-folder> [root]
// Visits every place and sub-route at 412x749 (phone) and 1366x768, light and dark, and records
// page errors, failed requests, suspect text, small targets, unlabeled controls and sideways overflow.
// Then cycles the five places several times and records listener / node / heap growth.
import {serveStatic, launch} from '../cdp.mjs'
import fs from 'node:fs'
import path from 'node:path'

const out = process.argv[2]
const root = process.argv[3] || process.cwd()
if (!out) throw new Error('Pass an output folder')
fs.mkdirSync(out, {recursive: true})

const DRILLS = ['find-note', 'build', 'shapes', 'arpeggios', 'triads', 'caged', 'changes', 'strum', 'keep-time', 'hear-rhythm',
  'fade-carry', 'picking', 'hear-degree', 'hear-interval', 'hear-chords', 'play-back', 'land', 'call-answer']
const ROUTES = ['stand', 'practice', 'practice/today', ...['geo', 'scales', 'chords', 'rhythm', 'ears', 'improv'].map(a => 'practice/area/' + a),
  ...DRILLS.map(d => `practice/${d}?level=1`), 'library', 'library/B03', 'library/B04', 'library/BTS-CREEP', 'library/chords', 'library/chords/C', 'library/terms',
  'fretboard', ...['shapes', 'boxes', 'intervals', 'chords', 'modes', 'keys', 'common', 'string', 'guide', 'build', 'explain'].map(s => 'fretboard/' + s),
  'jam', 'jam/song', 'jam/ii-v-i', 'tuner', 'settings', 'nowhere-at-all']

const SCAN = `(() => {
  const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el)
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth }
  const ctl = [...document.querySelectorAll('button,a[href],[role=button],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(vis)
  const name = b => (b.getAttribute('aria-label') || b.innerText || b.title || b.value || b.getAttribute('placeholder') || '').trim().replace(/\\s+/g,' ').slice(0,40)
  const unlabeled = ctl.filter(b => !name(b) && !b.getAttribute('aria-labelledby') && !(b.labels && b.labels.length)).map(b => b.outerHTML.slice(0,110))
  const small = ctl.map(b => { const r = b.getBoundingClientRect(); return [name(b), Math.round(r.width), Math.round(r.height)] }).filter(([,w,h]) => w < 24 || h < 24)
  const text = document.body.innerText || ''
  const sus = []
  const pats = [[/\\bNaN\\b/g,'NaN'],[/\\bundefined\\b/g,'undefined'],[/\\[object \\w+\\]/g,'object'],[/\\bnull\\b/g,'null'],
    [/\\bpractis(e|ing|ed)\\b/gi,'UK practise'],[/\\bLet[’']s\\b/g,'Lets'],[/\\b(magic(al)?|journey|unlock|deep dive|superpower|game-changer)\\b/gi,'banned'],
    [/Great job/gi,'banned'],[/\\b[A-G]#(?![0-9a-z])/g,'ascii sharp'],[/\\b[A-G]b(?=[\\s,.)])/g,'ascii flat'],[/\\s{2,}[.,]/g,'space before punct'],[/\\.\\.(?!\\.)/g,'double dot']]
  for (const [re, tag] of pats) { const m = text.match(re); if (m) { const i = text.search(re); sus.push([tag, m.length, text.slice(Math.max(0,i-50), i+50).replace(/\\s+/g,' ')]) } }
  const ids = {}; document.querySelectorAll('[id]').forEach(e => { ids[e.id] = (ids[e.id]||0)+1 })
  const dupIds = Object.entries(ids).filter(([,n]) => n > 1).map(([k,n]) => k + '×' + n).slice(0,10)
  const place = document.querySelector('.iv-place:not([hidden])')
  return {hash: location.hash, place: place?.dataset.place || null, title: document.title,
    h1: [...document.querySelectorAll('h1')].filter(vis).map(h => h.innerText.trim().slice(0,60)),
    overflowX: document.documentElement.scrollWidth - innerWidth,
    controls: ctl.length, small: small.slice(0,12), smallCount: small.length, unlabeled: unlabeled.slice(0,8), unlabeledCount: unlabeled.length,
    sus, dupIds, imgsNoAlt: [...document.querySelectorAll('img:not([alt])')].length,
    lead: (place?.innerText || text).replace(/\\s+/g,' ').slice(0,260)}
})()`

const site = await serveStatic(root)
const report = {views: [], growth: []}
const sizes = [
  {tag: 'phone', width: 412, height: 749, mobile: true, scale: 1},
  {tag: 'desk', width: 1366, height: 768, mobile: false, scale: 1},
]
const init = theme => `try{localStorage.setItem('interval.tour.v1','done');localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:${JSON.stringify(theme)}}))}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`

try {
  for (const sz of sizes) for (const theme of ['light', 'dark']) {
    const chrome = await launch({width: sz.width, height: sz.height})
    try {
      const p = await chrome.page('about:blank', {width: sz.width, height: sz.height, mobile: sz.mobile, scale: sz.scale, init: init(theme)})
      const failed = []
      await p.send('Network.enable')
      const reqs = new Map()
      p.on(m => {
        if (m.method === 'Network.requestWillBeSent') reqs.set(m.params.requestId, m.params.request.url)
        if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) failed.push(m.params.response.status + ' ' + m.params.response.url.replace(site.url, '/'))
        if (m.method === 'Network.loadingFailed' && !m.params.canceled) failed.push('fail ' + (reqs.get(m.params.requestId) || '').replace(site.url, '/') + ' ' + m.params.errorText)
      })
      let i = 0
      for (const route of ROUTES) {
        if (theme === 'dark' && !/^(stand|practice|practice\/find-note\?level=1|library|library\/B03|fretboard|fretboard\/shapes|jam|tuner|settings)$/.test(route)) continue
        failed.length = 0; p.errors.length = 0
        await p.goto(site.url + `index.html?w=${i++}#/` + route)
        await p.sleep(route.startsWith('jam') || route.startsWith('fretboard') ? 2600 : 1800)
        let m
        try { m = await p.eval(SCAN) } catch (e) { m = {scanError: String(e)} }
        const rec = {size: sz.tag, theme, route, ...m, errors: [...new Set(p.errors)].slice(0, 6), failed: [...new Set(failed)].slice(0, 8)}
        report.views.push(rec)
        if (theme === 'light' && (sz.tag === 'phone' || /^(stand|practice|library|library\/B03|fretboard|jam|tuner|settings|nowhere-at-all)$/.test(route)))
          await p.shot(path.join(out, `${sz.tag}-${theme}-${route.replace(/[/?=&]/g, '_')}.png`))
        console.log(sz.tag, theme, route, '→', m.place, m.hash, 'err', rec.errors.length, 'fail', rec.failed.length, 'sus', (m.sus || []).map(s => s[0]).join(','), 'small', m.smallCount, 'unl', m.unlabeledCount, 'ovf', m.overflowX)
      }
      // Growth: cycle the places in one document with hash changes only.
      if (theme === 'light') {
        await p.goto(site.url + 'index.html?growth=1#/stand'); await p.sleep(2500)
        await p.send('Performance.enable')
        const metric = async () => Object.fromEntries((await p.send('Performance.getMetrics')).metrics.filter(x => /JSEventListeners|^Nodes$|JSHeapUsedSize|Documents|LayoutObjects/.test(x.name)).map(x => [x.name, Math.round(x.value)]))
        const places = ['practice', 'library', 'fretboard', 'jam', 'stand', 'practice/find-note?level=1', 'library/B03', 'fretboard/shapes']
        for (let c = 0; c < 5; c++) {
          for (const r of places) { await p.eval(`location.hash='#/${r}'`); await p.sleep(900) }
          await p.send('HeapProfiler.collectGarbage').catch(() => {})
          await p.sleep(400)
          const mm = await metric()
          report.growth.push({size: sz.tag, cycle: c, ...mm})
          console.log('growth', sz.tag, c, JSON.stringify(mm))
        }
        report.growthErrors = [...new Set(p.errors)].slice(0, 10)
      }
      await p.close()
    } finally { await chrome.close() }
  }
} finally { site.close() }
fs.writeFileSync(path.join(out, 'walk.json'), JSON.stringify(report, null, 2) + '\n')
console.log('wrote', path.join(out, 'walk.json'))
