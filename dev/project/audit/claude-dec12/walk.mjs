// Claude's independent checkpoint walk, 12 Dec 2026. Read-only: fresh Chrome profile,
// static server with sw.js refused. Writes only into the folder passed as argv[2].
//   node dev/project/audit/claude-dec12/walk.mjs dev/project/audit/claude-dec12/run1
import {serveStatic, launch} from './cdp.mjs'
import fs from 'node:fs'
import path from 'node:path'

const out = process.argv[2]
if (!out) throw new Error('Pass an output folder')
fs.mkdirSync(out, {recursive: true})
const report = {views: [], first: null}

// Per-view metrics: visible controls, small targets, overflow, text, headings, unlabeled buttons,
// low-contrast text samples (computed colour vs nearest opaque background).
const METRICS = `(() => {
  const place = document.querySelector('.iv-place:not([hidden])')
  const root = place || document.body
  const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el)
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth }
  const ctl = [...document.querySelectorAll('button,a[href],[role=button],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(vis)
  const name = b => (b.getAttribute('aria-label') || b.innerText || b.title || b.value || '').trim().replace(/\\s+/g,' ').slice(0,40)
  const unlabeled = ctl.filter(b => !name(b) && !b.getAttribute('aria-labelledby')).map(b => b.outerHTML.slice(0,90))
  const small = ctl.map(b => { const r = b.getBoundingClientRect(); return [name(b), Math.round(r.width), Math.round(r.height)] }).filter(([,w,h]) => w < 24 || h < 24)
  const lum = c => { const m = c.match(/[\\d.]+/g); if (!m) return null; const [r,g,b,a=1] = m.map(Number); if (a < 0.99) return null
    const f = v => { v/=255; return v <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4 }; return .2126*f(r)+.7152*f(g)+.0722*f(b) }
  const bgOf = el => { for (let e = el; e; e = e.parentElement) { const L = lum(getComputedStyle(e).backgroundColor); if (L != null) return L } return null }
  const low = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const seen = new Set()
  while (walker.nextNode()) { const t = walker.currentNode; const el = t.parentElement
    if (!el || seen.has(el) || !t.textContent.trim() || !vis(el)) continue; seen.add(el)
    const cs = getComputedStyle(el); const fg = lum(cs.color); const bg = bgOf(el); if (fg == null || bg == null) continue
    const ratio = (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05); const px = parseFloat(cs.fontSize)
    const need = (px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700)) ? 3 : 4.5
    if (ratio < need) low.push([t.textContent.trim().slice(0,40), +ratio.toFixed(2), px]) }
  const fonts = {}; seen.forEach(el => { const px = Math.round(parseFloat(getComputedStyle(el).fontSize)); fonts[px] = (fonts[px]||0)+1 })
  return {hash: location.hash, place: place?.dataset.place, title: document.title,
    overflowX: document.documentElement.scrollWidth - innerWidth, scrollH: document.scrollingElement.scrollHeight,
    headings: [...root.querySelectorAll('h1,h2,h3')].filter(vis).map(h => h.tagName + ' ' + h.innerText.trim().slice(0,50)),
    text: (root.innerText||'').replace(/\\s+/g,' ').slice(0,700),
    controls: ctl.length, small, unlabeled: unlabeled.slice(0,10), lowContrast: low.slice(0,15), fontPx: fonts,
    dialogs: [...document.querySelectorAll('[role=dialog],dialog[open]')].filter(vis).map(d => (d.getAttribute('aria-label')||d.innerText).slice(0,120)) }
})()`

const site = await serveStatic(process.cwd())
const sizes = [
  {tag: 'phone', width: 412, height: 749, mobile: true, scale: 2},
  {tag: 'desk', width: 1366, height: 768, mobile: false, scale: 1},
]
const routes = ['stand', 'practice', 'library', 'library/B03', 'fretboard', 'jam']
try {
  for (const sz of sizes) for (const theme of ['light', 'dark']) {
    const chrome = await launch({width: sz.width, height: sz.height})
    try {
      // 1. Cold first run: no tour skip, record what a new player sees first.
      if (theme === 'light') {
        const p = await chrome.page(site.url + 'index.html', {width: sz.width, height: sz.height, mobile: sz.mobile, scale: sz.scale,
          init: `Object.defineProperty(navigator,'mediaDevices',{value:undefined})`})
        await p.sleep(3500)
        const m = await p.eval(METRICS)
        report.views.push({size: sz.tag, theme, route: 'first-run', ...m, errors: [...p.errors]})
        await p.shot(path.join(out, `${sz.tag}-first-run.png`))
        await p.close()
      }
      // 2. Each place with tour done.
      const p = await chrome.page('about:blank', {width: sz.width, height: sz.height, mobile: sz.mobile, scale: sz.scale,
        init: `localStorage.setItem('interval.tour.v1','done');localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:${JSON.stringify(theme)}}));Object.defineProperty(navigator,'mediaDevices',{value:undefined})`})
      for (const route of routes) {
        await p.goto(site.url + 'index.html?v=' + routes.indexOf(route) + '#/' + route)
        try { await p.wait(`document.querySelector('.iv-place:not([hidden])')?.dataset.place===${JSON.stringify(route.split('/')[0])}`, {timeout: 12000}) } catch (e) { console.log('wait failed', route) }
        await p.eval('document.fonts.ready.then(()=>1)')
        await p.sleep(1800)
        const m = await p.eval(METRICS)
        report.views.push({size: sz.tag, theme, route, ...m, errors: [...p.errors]})
        p.errors.length = 0
        const f = `${sz.tag}-${theme}-${route.replace('/', '-')}.png`
        await p.shot(path.join(out, f))
        if (sz.tag === 'phone' && theme === 'light') await p.shot(path.join(out, f.replace('.png', '-full.png')), {fullPage: true})
        console.log(sz.tag, theme, route, m.place, 'ctl', m.controls, 'small', m.small.length, 'low', m.lowContrast.length, 'ovf', m.overflowX)
      }
      await p.close()
    } finally { await chrome.close() }
  }
} finally { site.close() }
fs.writeFileSync(path.join(out, 'walk.json'), JSON.stringify(report, null, 2) + '\n')
