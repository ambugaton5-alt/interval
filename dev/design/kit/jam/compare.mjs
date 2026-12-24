// Interval kit · Jam prototype · today beside the prototype
//   node dev/design/kit/jam/compare.mjs     writes frames/compare-desk.jpg, compare-desk-edit.jpg, compare-phone.jpg
// Run before.mjs and check.mjs --frames first: this only lays their pictures side by side with their numbers.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {launch} from '../../specimen/cdp.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const B = JSON.parse(fs.readFileSync(path.join(here, 'before.json'), 'utf8')), A = JSON.parse(fs.readFileSync(path.join(here, 'after.json'), 'utf8')).states
const img = n => `data:image/jpeg;base64,${fs.readFileSync(path.join(here, 'frames', n + '.jpg')).toString('base64')}`
const pct = x => Math.round(x * 100) + '%'
const fig = (n, title, lines) => `<figure><figcaption><b>${title}</b>${lines.map(l => `<span>${l}</span>`).join('')}</figcaption><img src="${img(n)}"></figure>`
const page = (dir, figs) => `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;padding:20px;background:#e9e6df;color:#1d1b18;font:15px/1.4 system-ui,sans-serif;display:flex;flex-direction:${dir};gap:20px;align-items:flex-start;width:max-content}
  figure{margin:0;display:flex;flex-direction:column;gap:8px}figcaption{display:flex;flex-direction:column;gap:2px;max-width:${dir === 'row' ? '390px' : 'none'}}
  b{font-size:17px}span{color:#4a4640}img{display:block;border:1px solid #bdb7ab}</style>${figs.join('')}`
const d = B.sizes.desk, p = B.sizes.phone
const sets = {
  'compare-desk': ['column', [
    fig('before-desk', 'Today · 1366 × 768', [`Neck ${d.neck.width} × ${d.neck.height}, ${pct(d.neck.shareOfScreen)} of the screen. ${d.under44.length} of ${d.controlsOnFirstScreen} controls are under 44 px. ${d.controlsAboveNeck} controls sit above the neck.`]),
    fig('after-desk-play', 'Prototype · Play', [`Neck ${A['desk-play'].neck.width} × ${A['desk-play'].neck.height}, ${pct(A['desk-play'].neck.share)} of the screen. Every control is 44 px or more. ${A['desk-play'].aboveNeck} controls sit above the neck. The neck drawing is a stand-in.`]),
  ]],
  'compare-desk-edit': ['column', [
    fig('before-desk-build', 'Today · Build', [`The sheet covers ${pct(B.sheets.build.desk.neckCovered)} of the neck and dims the rest. Nothing on the neck can be reached while it is open.`]),
    fig('after-desk-write', 'Prototype · Write, bar 4 changed from F to Fm', ['The editor sits beside the neck. The neck shows the new chord, with the borrowed A♭ in blue, and the line under it says which notes move.']),
  ]],
  'compare-phone': ['row', [
    fig('before-phone', 'Today', [`The neck starts ${p.neck.top} px down and gets ${pct(p.neck.shareOfScreen)} of the screen. ${p.under44.length} of ${p.controlsOnFirstScreen} controls are under 44 px.`]),
    fig('after-phone-play', 'Prototype · Play', [`The neck starts ${A['phone-play'].neck.top} px down and gets ${pct(A['phone-play'].neck.share)}. Every control is 44 px or more. The neck drawing is a stand-in for the app’s own.`]),
    fig('before-phone-build', 'Today · Build', [`The sheet covers ${pct(B.sheets.build.phone.neckCovered)} of the neck.`]),
    fig('after-phone-write', 'Prototype · Write', ['The neck stays, shorter. The editor docks under it and the five places step aside until you go back to Play.']),
  ]],
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'jam-compare-'))
const chrome = await launch({width: 1800, height: 1200})
try {
  for (const [name, [dir, figs]] of Object.entries(sets)) {
    const f = path.join(tmp, name + '.html'); fs.writeFileSync(f, page(dir, figs))
    const pg = await chrome.page('file:///' + f.replace(/\\/g, '/'), {width: 1800, height: 1200}); await pg.sleep(500)
    const [w, h] = await pg.eval(`[document.body.scrollWidth, document.body.scrollHeight]`)
    await pg.size(w, h); await pg.sleep(200)
    await pg.shot(path.join(here, 'frames', name + '.jpg'), {format: 'jpeg', quality: 86, clip: {x: 0, y: 0, width: w, height: h, scale: 1}})
    await pg.close(); console.log('wrote', name, `${w}×${h}`)
  }
} finally { await chrome.close(); fs.rmSync(tmp, {recursive: true, force: true}) }
