// Interval kit · check
//   node dev/design/kit/check.mjs               rules, contrast, map, then the page in headless Chrome
//   node dev/design/kit/check.mjs --no-browser  the parts that need no browser
//   node dev/design/kit/check.mjs --frames      also write frames/*.jpg (day and night, desk and phone)
// Exit code 1 if any check fails. No packages. Chrome runs in a fresh temporary profile.
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {aliases, snapshot, buildMap, census, data} from './build.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../../..')
const args = new Set(process.argv.slice(2))
const read = f => fs.readFileSync(path.join(here, f), 'utf8')
const FILES = ['base.css', 'button.css', 'segment.css', 'chip.css', 'card.css', 'sheet.css']

let failed = 0
const lines = []
const ok = (pass, name, detail = '') => { if (!pass) failed++; lines.push(`${pass ? 'pass' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`) }
const note = (name, detail) => lines.push(`note  ${name}  ${detail}`)

// ---------------------------------------------------------------- 1 · the stylesheets keep to the table
const strip = css => css.replace(/\/\*[\s\S]*?\*\//g, '')
for (const f of FILES) {
  const css = strip(read(f))
  const decls = [...css.matchAll(/([\w-]+)\s*:\s*([^;{}]+)[;}]/g)].map(m => [m[1], m[2].trim()])
  const bad = []
  for (const [prop, val] of decls) {
    if (/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|oklch\(|oklab\(|color-mix\(/i.test(val)) bad.push(`${prop}: ${val} (a colour written out)`)
    if (/!important/.test(val)) bad.push(`${prop}: ${val} (!important)`)
    for (const v of val.matchAll(/var\((--[\w-]+)/g)) if (!v[1].startsWith('--ik-')) bad.push(`${prop} reads ${v[1]} (not a kit alias)`)
    if (prop === 'font-size' && !/^var\(--ik-t-[\w-]+\)$/.test(val)) bad.push(`font-size: ${val}`)
    if (prop === 'font' && !/var\(--ik-w-[\w-]+\) var\(--ik-t-[\w-]+\)\/[\d.]+ var\(--ik-(sans|serif)\)/.test(val)) bad.push(`font: ${val}`)
    if (prop === 'font-weight' && !/^var\(--ik-w-[\w-]+\)$/.test(val)) bad.push(`font-weight: ${val}`)
    if (prop === 'border-radius' && !val.split(/\s+(?![^(]*\))/).every(p => /^(0|var\(--ik-r-[\w-]+\)|calc\(var\(--ik-r-[\w-]+\) - \d+px\))$/.test(p))) bad.push(`border-radius: ${val}`)
    if (prop === 'box-shadow' && !val.split(/,(?![^(]*\))/).map(s => s.trim()).every(p => p === 'none' || /^var\(--ik-e-[\w-]+\)$/.test(p) || /^inset (-?[\d.]+(px)? ){3,4}var\(--ik-(here|rule|line|ink|ink-3)\)$/.test(p))) bad.push(`box-shadow: ${val}`)
  }
  ok(!bad.length, `${f} uses only the token table`, bad.slice(0, 4).join(' | '))
}
const snap = snapshot()
ok(!snap.missing.length, 'every alias names a variable the app defines', snap.missing.join(', '))
const c = census()
ok(c.after.sizes === 8, 'type sizes', `${c.before.sizes} measured, ${c.after.sizes} in the kit`)
ok(c.after.corners === 4, 'corners', `${c.before.corners} measured, ${c.after.corners} in the kit`)
ok(c.after.weights === 4, 'weights', `${c.before.weights} measured, ${c.after.weights} in the kit (3 sans, 1 serif)`)
ok(aliases.filter(a => /^--ik-e-(laid|lift|float)$/.test(a.name)).length === 3, 'heights', `${c.before.shadows} shadows measured; 3 heights, press and well in the kit`)

// ---------------------------------------------------------------- 2 · contrast, from the measured values
const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255) }
const lum = col => { const [r, g, b] = hex(col).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
const PLACES = ['stand', 'fretboard', 'library', 'practice', 'jam']
for (const [theme, t] of [['day', data.css.tokens], ['night', data.css.tokensNight]]) {
  const text = [['ink on stock', '--iv-ink', '--iv-surface'], ['ink on well', '--iv-ink', '--iv-sunken'], ['ink on desk', '--iv-ink', '--iv-paper'],
    ['ink 2 on stock', '--iv-ink-2', '--iv-surface'], ['ink 2 on well', '--iv-ink-2', '--iv-sunken'], ['ink 2 on desk', '--iv-ink-2', '--iv-paper'],
    ['primary label on ink', '--iv-paper', '--iv-ink']]
  const worstText = text.map(([n, a, b]) => [n, ratio(t[a], t[b])]).sort((x, y) => x[1] - y[1])[0]
  ok(worstText[1] >= 4.5, `${theme}: text is at least 4.5 to 1`, `lowest is ${worstText[0]} at ${worstText[1].toFixed(2)}`)
  const marks = PLACES.flatMap(p => [[`${p} cloth on stock`, ratio(t['--cloth-' + p], t['--iv-surface'])], [`${p} cloth on well`, ratio(t['--cloth-' + p], t['--iv-sunken'])]]).sort((x, y) => x[1] - y[1])
  ok(marks[0][1] >= 3, `${theme}: the cloth mark is at least 3 to 1`, `lowest is ${marks[0][0]} at ${marks[0][1].toFixed(2)}`)
  ok(ratio(t['--iv-focus'], t['--iv-paper']) >= 3 && ratio(t['--iv-focus'], t['--iv-surface']) >= 3, `${theme}: the focus ring is at least 3 to 1`)
  const onCloth = PLACES.map(p => [p, ratio(t['--fo-cloth-ink'], t['--cloth-' + p])]).filter(x => x[1] < 4.5)
  if (onCloth.length) note(`${theme}: why small type never sits on cloth`, onCloth.map(([p, r]) => `${p} ${r.toFixed(2)}`).join(', ') + ' (cloth ink on cloth, under 4.5)')
  note(`${theme}: edges that are decoration, not information`, `disabled label ${ratio(t['--iv-ink-3'], t['--iv-paper']).toFixed(2)}, chip edge ${ratio(t['--iv-line'], t['--iv-surface']).toFixed(2)}, rule ${ratio(t['--iv-rule'], t['--iv-surface']).toFixed(2)}`)
}

// ---------------------------------------------------------------- 3 · the map
const map = buildMap()
ok(map.treatments === data.groups.length && !map.rows.some(r => r.target === 'unplaced'), 'every measured treatment has a place', `${map.treatments} of ${data.groups.length}`)
const disk = f => fs.existsSync(path.join(here, f)) ? read(f) : ''
ok(disk('tokens.snapshot.css') === snap.css && disk('map.json') === JSON.stringify(map, null, 1) + '\n', 'generated files are current', 'if not, run build.mjs')

// ---------------------------------------------------------------- 4 · the page, in Chrome
async function browser() {
  const {launch} = await import('../specimen/cdp.mjs')
  const allow = /^\/(dev\/design\/kit\/[\w.-]+\.(html|css|json)|dev\/src\/page\/blocks\/15-fw-icons\.js|folio\.css|icon\.svg|fonts\/[\w.-]+\.woff2?|paper\/[\w./-]+\.(png|webp))$/
  const types = {'.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff'}
  const served = new Set(), refused = new Set()
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    const file = path.join(root, p)
    if (!allow.test(p) || p.includes('..') || !fs.existsSync(file)) { refused.add(p); res.writeHead(404).end(); return }
    served.add(p); res.writeHead(200, {'Content-Type': types[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store'}).end(fs.readFileSync(file))
  })
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  const base = `http://127.0.0.1:${server.address().port}/dev/design/kit/kit.html`
  const probe = `(async () => {
    await document.fonts.ready
    const out = {fonts: ['Instrument Sans', 'Newsreader'].map(f => document.fonts.check('16px "' + f + '"')), overflow: document.documentElement.scrollWidth - innerWidth, small: [], sizes: {}, icons: document.querySelectorAll('main svg').length}
    const inside = (el, x, y) => { const hit = document.elementFromPoint(x, y); return !!hit && (hit === el || el.contains(hit)) }
    for (const el of document.querySelectorAll('[data-hit] :is(button, a, [role=radio], [role=tab])')) {
      if (el.disabled) continue
      el.scrollIntoView({block: 'center', inline: 'center'})
      const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2
      const tall = inside(el, cx, cy - 21.5) && inside(el, cx, cy + 21.5), wide = inside(el, cx - 21.5, cy) && inside(el, cx + 21.5, cy)
      if (!tall || !wide) out.small.push((el.getAttribute('aria-label') || el.textContent.trim()).slice(0, 24) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height))
    }
    for (const el of document.querySelectorAll('main [class*="ik-"], main [class*="ik-"] *')) {
      if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue
      const s = parseFloat(getComputedStyle(el).fontSize); out.sizes[s] = (out.sizes[s] || 0) + 1
    }
    const cs = getComputedStyle(document.body)
    out.here = cs.getPropertyValue('--place-cloth').trim()
    out.tooth = getComputedStyle(document.querySelector('.ik-card')).backgroundImage
    out.allowed = ['label', 'small', 'body', 'title', 'figure', 'read', 'h2', 'h1'].map(k => { const d = document.createElement('i'); d.style.fontSize = 'var(--ik-t-' + k + ')'; document.body.append(d); const v = parseFloat(getComputedStyle(d).fontSize); d.remove(); return v })
    scrollTo(0, 0)
    return out
  })()`
  const norm = v => String(v).trim().toLowerCase()
  for (const [w, h, label] of [[1440, 900, 'desk'], [390, 844, 'phone']]) {
    for (const theme of ['day', 'night']) {
      // One Chrome per page: a background tab in headless Chrome paints no frames.
      const chrome = await launch({width: w, height: h})
      try {
        const page = await chrome.page(`${base}?place=jam${theme === 'night' ? '&theme=dark' : ''}`, {width: w, height: h, mobile: w < 600})
        const r = await page.eval(probe)
        const tag = `${label} ${theme}`
        ok(!page.errors.length, `${tag}: no errors on the page`, page.errors.slice(0, 2).join(' | '))
        ok(r.fonts.every(Boolean), `${tag}: Instrument Sans and Newsreader loaded`)
        ok(r.overflow <= 0, `${tag}: nothing wider than the screen`, r.overflow > 0 ? `${r.overflow}px over` : '')
        ok(!r.small.length, `${tag}: every control can be hit across 44 by 44`, r.small.slice(0, 5).join(' | '))
        if (label === 'desk' && theme === 'day') {
          // The check has to be able to fail: take away the small controls' extended target and it must object.
          await page.eval(`document.head.insertAdjacentHTML('beforeend', '<style id="neg">.ik-btn.is-small::after,.ik-chip::after,.ik-seg > *::after{display:none}</style>')`)
          const neg = await page.eval(probe)
          await page.eval(`document.getElementById('neg').remove()`)
          ok(neg.small.length > 0, 'the 44 by 44 check fails when the extended targets are removed', `${neg.small.length} controls reported`)
        }
        const stray = Object.keys(r.sizes).map(Number).filter(s => !r.allowed.some(a => Math.abs(a - s) < 0.01))
        ok(!stray.length, `${tag}: every piece of kit text is one of the 8 sizes`, stray.length ? 'also ' + stray.join(', ') : Object.keys(r.sizes).sort((a, b) => a - b).join(', '))
        const want = (theme === 'night' ? data.css.tokensNight : data.css.tokens)['--cloth-jam']
        ok(norm(r.here) === norm(want), `${tag}: the place sets the cloth`, `${r.here} against ${want} measured`)
        ok(/url\(/.test(r.tooth), `${tag}: paper texture is on the card`)
        ok(r.icons >= 10, `${tag}: pen icons drawn`, `${r.icons}`)
        if (args.has('--frames')) {
          const m = await page.send('Page.getLayoutMetrics')
          const full = {x: 0, y: 0, width: w, height: Math.ceil(m.cssContentSize.height), scale: 1}
          await page.shot(path.join(here, 'frames', `kit-${label}-${theme}.jpg`), {clip: full, format: 'jpeg', quality: 84})
        }
        await page.close()
      } finally { await chrome.close() }
    }
  }
  server.close()
  const missing = [...refused].filter(p => p !== '/favicon.ico')
  ok(!missing.length, 'nothing the page asked for was missing', missing.slice(0, 4).join(', '))
  ok([...served].some(p => p.startsWith('/paper/')) && [...served].some(p => p.startsWith('/fonts/')), 'fonts and paper came from the repository')
}

if (!args.has('--no-browser')) {
  try { await browser() } catch (e) { ok(false, 'the page in Chrome', e.message) }
} else note('browser checks', 'skipped')

console.log(lines.join('\n'))
console.log(failed ? `\n${failed} failed` : `\nall ${lines.filter(l => l.startsWith('pass')).length} checks passed`)
process.exit(failed ? 1 : 0)
