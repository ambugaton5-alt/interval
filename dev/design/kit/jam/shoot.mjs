// Interval kit · Jam prototype · pictures
//   node dev/design/kit/jam/shoot.mjs [name ...]     writes frames/after-*.jpg (all, or only the names given)
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import {fileURLToPath} from 'node:url'
import {launch} from '../../specimen/cdp.mjs'

export const here = path.dirname(fileURLToPath(import.meta.url))
export const root = path.resolve(here, '../../../..')
export const SIZES = {desk: [1366, 768], wide: [1440, 900], phone: [390, 844], small: [375, 812]}
export const SHOTS = [
  ['desk-play', 'desk', ''], ['desk-write', 'desk', 'mode=write&bar=4&chord=Fm'], ['desk-band', 'desk', 'mode=write&tab=band'], ['desk-tracks', 'desk', 'side=tracks'],
  ['desk-tempo', 'desk', 'side=tempo'], ['desk-play-night', 'desk', 'theme=dark'], ['desk-write-night', 'desk', 'mode=write&bar=4&chord=Fm&theme=dark'],
  ['wide-play', 'wide', ''], ['wide-write', 'wide', 'mode=write&bar=4&chord=Fm'],
  ['phone-play', 'phone', ''], ['phone-options', 'phone', 'side=open'], ['phone-write', 'phone', 'mode=write&bar=4&chord=Fm'], ['phone-band', 'phone', 'mode=write&tab=band'], ['phone-tracks', 'phone', 'side=tracks'],
  ['phone-tempo', 'phone', 'side=tempo'], ['phone-play-night', 'phone', 'theme=dark'], ['phone-write-night', 'phone', 'mode=write&bar=4&chord=Fm&theme=dark'],
  ['small-play', 'small', ''], ['small-write', 'small', 'mode=write&bar=4&chord=Fm'],
]
// Serves this prototype and the few app files it borrows. Nothing else, and never sw.js.
export function serve() {
  const allow = /^\/(dev\/design\/kit\/[\w.-]+\.css|dev\/design\/kit\/jam\/[\w.-]+\.(html|css|js|json)|dev\/design\/kit\/jam\/frames\/[\w.-]+\.jpg|dev\/src\/page\/blocks\/15-fw-icons\.js|folio\.css|icon\.svg|fonts\/[\w.-]+\.woff2?|paper\/[\w./-]+\.(png|webp))$/
  const types = {'.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff'}
  const refused = new Set()
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname), file = path.join(root, p)
    if (!allow.test(p) || p.includes('..') || !fs.existsSync(file)) { if (p !== '/favicon.ico') refused.add(p); res.writeHead(404).end(); return }
    res.writeHead(200, {'Content-Type': types[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store'}).end(fs.readFileSync(file))
  })
  return new Promise(r => server.listen(0, '127.0.0.1', () => r({base: `http://127.0.0.1:${server.address().port}/dev/design/kit/jam/`, refused, close: () => server.close()})))
}
export async function open(chrome, site, size, query) {
  const [w, h] = SIZES[size]
  const page = await chrome.page(null, {width: w, height: h, mobile: w < 600})
  await page.goto(site.base + 'jam.html' + (query ? '?' + query : ''))
  await page.wait(`!!document.querySelector('#board svg') && !!window.__jam`, {timeout: 20000})
  await page.eval(`document.fonts.ready.then(() => true)`)
  await page.sleep(350)
  return page
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const want = process.argv.slice(2), site = await serve()
  const bySize = {}
  for (const s of SHOTS) if (!want.length || want.includes(s[0])) (bySize[s[1]] ||= []).push(s)
  for (const [size, shots] of Object.entries(bySize)) {
    const [w, h] = SIZES[size], chrome = await launch({width: w, height: h})
    try { for (const [name, , query] of shots) { const page = await open(chrome, site, size, query); await page.shot(path.join(here, 'frames', `after-${name}.jpg`), {format: 'jpeg', quality: 86}); if (page.errors.length) console.log(name, 'errors', page.errors.slice(0, 3)); await page.close(); console.log('wrote', name) } }
    finally { await chrome.close() }
  }
  if (site.refused.size) console.log('refused', [...site.refused])
  site.close()
}
