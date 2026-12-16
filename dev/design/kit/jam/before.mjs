// Interval kit · Jam, before
//   node dev/design/kit/jam/before.mjs
// Photographs the live Jam from this checkout's build at the two sizes the prototype answers, by day,
// and writes before.json: every control on screen, where the neck sits, how much of the screen it gets,
// and what each sheet or menu holds and how much of the neck it covers.
// Fresh temporary Chrome profile; sw.js refused; nothing is stored anywhere but this folder.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {serveStatic, launch} from '../../specimen/cdp.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../../../..')
const prefs = `try{localStorage.setItem('interval.prefs.v1', JSON.stringify({spacing:'compressed',haptics:'on',doctrine:1,theme:'light',motion:'reduce'}))}catch(e){}`
const helpers = `
  const vis = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05 }
  const name = el => (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || el.value || '').replace(/\\s+/g, ' ').trim().slice(0, 44)
  const SEL = 'button, a[href], input, select, summary, [role=button], [role=tab], [role=radio], [role=switch], [role=slider], [role=option], [role=menuitem]'
  const board = [...document.querySelectorAll('.udf-board')].filter(vis)[0]
  const b = board ? board.getBoundingClientRect() : null
  // How much of the neck can actually be reached: a 12 by 6 grid of points, each asked what is on top there.
  const reach = () => { if (!b) return null; let on = 0, all = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) { const x = b.left + (i + .5) * b.width / 12, y = b.top + (j + .5) * b.height / 6; all++; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue; const hit = document.elementFromPoint(x, y); if (hit && (hit === board || board.contains(hit) || hit.contains(board) && !hit.closest('.iv-sheet, [role=dialog], .ivst-sheet, .ivs-palette'))) on++ } return +(on / all).toFixed(2) }
`
const probe = `(() => { ${helpers}
  const rows = [...document.querySelectorAll(SEL)].filter(el => vis(el) && !el.closest('.iv-menu')).map(el => { const r = el.getBoundingClientRect(); return {name: name(el), cls: String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className).split(/\\s+/).slice(0, 3).join(' '), x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height), onScreen: r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0, neck: !!el.closest('.udf-board, .udf')} })
  const controls = rows.filter(r => !r.neck)
  return {screen: [innerWidth, innerHeight], pageHeight: document.documentElement.scrollHeight,
    neck: b ? {top: Math.round(b.top + scrollY), height: Math.round(b.height), width: Math.round(b.width), shareOfScreen: +(Math.max(0, Math.min(innerHeight, b.bottom) - Math.max(0, b.top)) * Math.min(innerWidth, b.width) / (innerWidth * innerHeight)).toFixed(3), reachable: reach()} : null,
    controls: controls.length, controlsOnFirstScreen: controls.filter(r => r.onScreen).length, controlsAboveNeck: b ? controls.filter(r => r.y + r.h <= b.top + scrollY + 1).length : null,
    under44: controls.filter(r => r.onScreen && (r.h < 44 || r.w < 44)).map(r => r.name + ' ' + r.w + 'x' + r.h), list: controls}
})()`
const sheetProbe = sel => `(() => { ${helpers}
  const t = [...document.querySelectorAll(${JSON.stringify(sel)})].filter(vis)[0]; if (!t) return null
  const r = t.getBoundingClientRect()
  return {rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], neckReachable: reach(), neckCovered: b ? +(Math.max(0, Math.min(r.right, b.right) - Math.max(r.left, b.left)) * Math.max(0, Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top)) / (b.width * b.height)).toFixed(2) : null,
    heads: [...t.querySelectorAll('h1,h2,h3,h4,legend')].filter(vis).map(name).slice(0, 24), controls: [...t.querySelectorAll(SEL)].filter(vis).map(name)}
})()`
const menuProbe = `(() => { ${helpers} return [...document.querySelectorAll('.iv-menu')].map(m => [...m.querySelectorAll(SEL)].map(name)) })()`
const click = n => `(() => { const el = [...document.querySelectorAll('button, [role=button], summary, [role=tab]')].find(e => { const r = e.getBoundingClientRect(); return r.width > 1 && ((e.getAttribute('aria-label') || '') + ' ' + e.textContent).replace(/\\s+/g, ' ').trim().toLowerCase().startsWith(${JSON.stringify(n.toLowerCase())}) }); if (!el) return false; el.click(); return true })()`
const SHEETS = [
  ['build', ['Build'], '.ivj-sheet-build'], ['build-band', ['Build', 'Band'], '.ivj-sheet-build'], ['build-drums', ['Build', 'Drums'], '.ivj-sheet-build'],
  ['change', ['Backing track:'], '.ivj-sheet-track'], ['bar', ['Bar 1:'], '.ivs-palette'], ['meter', ['Time signature'], '.ivst-sheet'],
]
const site = await serveStatic(root)
const out = {made: new Date().toISOString(), route: '#/jam', sizes: {}, sheets: {}, menus: []}
async function jam(chrome, w, h) {
  const page = await chrome.page(null, {width: w, height: h, mobile: w < 600, init: prefs})
  await page.goto(site.url + '#/jam')
  await page.wait(`!!document.querySelector('.udf-board')`, {timeout: 30000})
  await page.sleep(2200)
  return page
}
for (const [w, h, label] of [[1366, 768, 'desk'], [390, 844, 'phone']]) {
  const chrome = await launch({width: w, height: h})
  try {
    let page = await jam(chrome, w, h)
    out.sizes[label] = await page.eval(probe)
    out.sizes[label].errors = page.errors.slice(0, 5)
    if (label === 'desk') out.menus = await page.eval(menuProbe)
    await page.shot(path.join(here, 'frames', `before-${label}.jpg`), {format: 'jpeg', quality: 86})
    await page.close()
    for (const [id, clicks, sel] of SHEETS) {
      page = await jam(chrome, w, h)
      for (const c of clicks) { await page.eval(click(c)); await page.sleep(900) }
      const s = await page.eval(sheetProbe(sel))
      if (s) (out.sheets[id] ||= {})[label] = label === 'desk' ? s : {rect: s.rect, neckReachable: s.neckReachable, neckCovered: s.neckCovered, controls: s.controls.length}
      if (id === 'build') await page.shot(path.join(here, 'frames', `before-${label}-build.jpg`), {format: 'jpeg', quality: 86})
      await page.close()
    }
  } finally { await chrome.close() }
}
site.close()
fs.writeFileSync(path.join(here, 'before.json'), JSON.stringify(out, null, 1) + '\n')
for (const [k, s] of Object.entries(out.sizes)) console.log(`${k} ${s.screen.join('x')}: ${s.controls} controls, ${s.controlsOnFirstScreen} on the first screen, ${s.controlsAboveNeck} above the neck, ${s.under44.length} under 44 px; neck top ${s.neck?.top}, ${s.neck?.width}x${s.neck?.height}, ${Math.round((s.neck?.shareOfScreen || 0) * 100)}% of the screen, ${Math.round((s.neck?.reachable || 0) * 100)}% reachable`)
for (const [k, s] of Object.entries(out.sheets)) console.log(`${k}: neck covered desk ${s.desk?.neckCovered}, phone ${s.phone?.neckCovered}; reachable desk ${s.desk?.neckReachable}, phone ${s.phone?.neckReachable}; ${s.desk?.controls.length} controls (desk)`)
console.log('menus:', out.menus.map(m => m.length).join(', '))
