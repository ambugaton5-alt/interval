// Interval kit · Jam prototype · check
//   node dev/design/kit/jam/check.mjs            rules, the map of today's controls, then every state in headless Chrome
//   node dev/design/kit/jam/check.mjs --frames   the same, and writes frames/after-*.jpg and after.json
// Exit code 1 if any check fails. No packages. Chrome runs in a fresh temporary profile and is served only
// this prototype, the kit's stylesheets, folio.css, the fonts, the paper textures and the pen icons.
import fs from 'node:fs'
import path from 'node:path'
import {launch} from '../../specimen/cdp.mjs'
import {here, SIZES, SHOTS, serve, open} from './shoot.mjs'

const args = new Set(process.argv.slice(2))
const read = f => fs.readFileSync(path.join(here, f), 'utf8')
let failed = 0
const lines = []
const ok = (pass, name, detail = '') => { if (!pass) failed++; lines.push(`${pass ? 'pass' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`) }
const note = (name, detail) => lines.push(`note  ${name}  ${detail}`)

// ---------------------------------------------------------------- 1 · the layout file draws nothing of its own
const strip = css => css.replace(/\/\*[\s\S]*?\*\//g, '')
function rules(f, allowNeck) {
  const decls = [...strip(read(f)).matchAll(/([\w-]+)\s*:\s*([^;{}]+)[;}]/g)].map(m => [m[1], m[2].trim()])
  const bad = []
  for (const [prop, val] of decls) {
    if (/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|oklch\(|oklab\(|color-mix\(/i.test(val)) bad.push(`${prop}: ${val} (a colour written out)`)
    if (/!important/.test(val)) bad.push(`${prop}: ${val} (!important)`)
    for (const v of val.matchAll(/var\((--[\w-]+)/g)) if (!v[1].startsWith('--ik-') && !(allowNeck && /^--c-(root|char|tone|lamp)$/.test(v[1]))) bad.push(`${prop} reads ${v[1]}`)
    if (prop === 'font-size' && !/^var\(--ik-t-[\w-]+\)$/.test(val)) bad.push(`font-size: ${val}`)
    if (prop === 'font' && !/var\(--ik-w-[\w-]+\) var\(--ik-t-[\w-]+\)\/[\d.]+ var\(--ik-(sans|serif)\)/.test(val)) bad.push(`font: ${val}`)
    if (prop === 'font-weight' && !/^var\(--ik-w-[\w-]+\)$/.test(val)) bad.push(`font-weight: ${val}`)
    if (prop === 'border-radius' && !/^(0|var\(--ik-r-[\w-]+\))$/.test(val)) bad.push(`border-radius: ${val}`)
    if (prop === 'box-shadow' && !val.split(/,(?![^(]*\))/).map(s => s.trim()).every(p => p === 'none' || /^var\(--ik-e-[\w-]+\)$/.test(p) || /^inset (-?[\d.]+(px)? ){3,4}var\(--ik-(here|rule|line|ink|ink-3)\)$/.test(p))) bad.push(`box-shadow: ${val}`)
    if (/^background(-color)?$/.test(prop) && !/^(none|var\(--ik-(desk|stock|well|here)\))$/.test(val)) bad.push(`${prop}: ${val}`)
  }
  ok(!bad.length, `${f} uses only the kit's table`, bad.slice(0, 4).join(' | '))
}
rules('jam.css', false)
rules('neck.css', true)
const js = read('jam.js'), html = read('jam.html')
ok(!/style="/.test(js) && !/style="/.test(html), 'no inline styles in the page or its script')
ok(!/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|AudioContext|new Audio|serviceWorker/.test(js), 'the prototype stores nothing, fetches nothing and makes no sound')
const BANNED = /Let’s|Let's|Great job|magic|journey|unlock|deep dive|\bdive\b|secret|superpower|game-changer|Here’s the thing|The real trick|It turns out|practis|the most famous|you’ll feel|!["'`<]/i
const said = [...js.matchAll(/'([^'\n]{12,})'|`([^`]{12,})`/g)].map(m => m[1] || m[2]).filter(s => /[a-z] [a-z]/.test(s) && !/[=>{};]/.test(s.replace(/\$\{[^}]*\}/g, '')))
ok(!said.some(s => BANNED.test(s)), 'the words on screen keep to the voice rules', said.filter(s => BANNED.test(s)).slice(0, 2).join(' | '))

// ---------------------------------------------------------------- 2 · every control Jam has today has a place
const before = JSON.parse(read('before.json')), where = JSON.parse(read('where.json'))
const liveNames = [...new Set(['desk', 'phone'].flatMap(k => before.sizes[k].list.map(c => c.name)))]
const placed = n => where.controls.filter(w => n.startsWith(w.live))
ok(liveNames.every(n => placed(n).length >= 1), 'every control on today’s Jam screen is placed', `${liveNames.length} names; unplaced: ${liveNames.filter(n => !placed(n).length).join(', ') || 'none'}`)
const menuNames = before.menus.flat()
ok(menuNames.every(n => where.menus.some(w => n.startsWith(w.live))), 'every item in today’s three menus is placed', `${menuNames.length} items; unplaced: ${menuNames.filter(n => !where.menus.some(w => n.startsWith(w.live))).join(', ') || 'none'}`)
ok(Object.keys(before.sheets).every(s => where.sheets.some(w => w.live === s)), 'every sheet has somewhere to go', Object.keys(before.sheets).join(', '))
const kinds = {}
for (const w of [...where.controls, ...where.menus]) kinds[w.kind] = (kinds[w.kind] || 0) + 1
note('what happened to them', Object.entries(kinds).map(([k, n]) => `${n} ${k}`).join(', '))

// ---------------------------------------------------------------- 3 · each state, in Chrome
const probe = `(async () => {
  const vis = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' }
  const name = el => (el.getAttribute('aria-label') || el.textContent || el.placeholder || '').replace(/\\s+/g, ' ').trim().slice(0, 30)
  const inside = (el, x, y) => { const hit = document.elementFromPoint(x, y); return !!hit && (hit === el || el.contains(hit)) }
  const board = document.getElementById('board'), b = board.getBoundingClientRect()
  const out = {screen: [innerWidth, innerHeight], fonts: ['Instrument Sans', 'Newsreader'].map(f => document.fonts.check('16px "' + f + '"')),
    overflowX: document.documentElement.scrollWidth - innerWidth, overflowY: document.documentElement.scrollHeight - innerHeight,
    neck: (() => { const n = board.querySelector('svg').getBoundingClientRect(); return {top: Math.round(n.top), width: Math.round(n.width), height: Math.round(n.height), share: +(n.width * n.height / (innerWidth * innerHeight)).toFixed(3)} })()}   // the strings and frets only, without the strip under them, to compare like with like
  // the neck: wholly on screen, and nothing on top of it anywhere
  let on = 0, all = 0
  for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) { all++; if (inside(board, b.left + (i + .5) * b.width / 12, b.top + (j + .5) * b.height / 6)) on++ }
  out.neck.reachable = +(on / all).toFixed(2)
  out.neck.onScreen = b.top >= 0 && b.left >= 0 && b.right <= innerWidth + .5 && b.bottom <= innerHeight + .5
  out.neck.markers = board.querySelectorAll('svg .nk-root, svg .nk-tone, svg .nk-fits, svg .nk-out').length
  out.neck.clipped = [...board.querySelectorAll('svg .nk-root, svg .nk-tone, svg .nk-fits, svg .nk-out, svg .nk-ring')].filter(m => { const r = m.getBoundingClientRect(); return r.left < b.left - .5 || r.right > b.right + .5 || r.top < b.top - .5 }).length
  const controls = [...document.querySelectorAll('button, a[href], input, select, [role=radio]')].filter(vis)
  out.controls = controls.length
  out.aboveNeck = controls.filter(el => el.getBoundingClientRect().bottom <= b.top + 1).length
  out.primary = controls.filter(el => el.matches('.ik-btn.is-primary')).map(name)
  // every control is a kit primitive, or one of the two stand-ins the kit does not have yet
  out.foreign = controls.filter(el => !el.matches('.ik-btn, .ik-chip, .ik-card, .ik-link, .ik-seg > *, .jp-field, .jp-level input, .jp-brand')).map(name)
  out.standins = controls.filter(el => el.matches('.jp-field, .jp-level input')).length
  out.unnamed = controls.filter(el => !name(el)).length
  // 44 by 44 under the finger, wherever it scrolls to; and its words fit inside it
  out.small = []; out.cut = []; out.offscreen = []
  for (const el of controls) {
    if (el.disabled) continue
    const sc = el.closest('.ik-sheet-body, .jp-chart'); if (sc) el.scrollIntoView({block: 'center', inline: 'center'})
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2
    if (r.left < -0.5 || r.right > innerWidth + .5 || r.top < -0.5 || r.bottom > innerHeight + .5) { out.offscreen.push(name(el)); continue }
    const tall = inside(el, cx, cy - 21) && inside(el, cx, cy + 21), wide = inside(el, cx - 21, cy) && inside(el, cx + 21, cy)   // 44 across, less a pixel each side for where two targets meet
    if (!tall || !wide) out.small.push(name(el) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height))
    if (el.scrollWidth > el.clientWidth + 1 && !el.matches('input, .is-icon')) out.cut.push(name(el))
  }
  for (const s of document.querySelectorAll('.ik-sheet-body, .jp-chart')) s.scrollTo(0, 0)
  // boxes that must hold their contents
  out.spill = [...document.querySelectorAll('.jp-legend, .jp-transport, .jp-song, .jp-top, .ik-seg, .jp-tabs, .ik-sheet-foot, .jp-keys')].filter(vis).filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.className.split(' ')[0])
  const allowed = ['label', 'small', 'body', 'title', 'figure', 'read', 'h2', 'h1'].map(k => { const d = document.createElement('i'); d.style.fontSize = 'var(--ik-t-' + k + ')'; document.body.append(d); const v = parseFloat(getComputedStyle(d).fontSize); d.remove(); return v })
  const sizes = new Set()
  for (const el of document.querySelectorAll('#app *')) { if (el.closest('svg') && !el.matches('text')) continue; if ([...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) sizes.add(parseFloat(getComputedStyle(el).fontSize)) }
  out.strayType = [...sizes].filter(s => !allowed.some(a => Math.abs(a - s) < 0.01))
  out.cloth = getComputedStyle(document.body).getPropertyValue('--ik-here').trim()
  out.sideShown = vis(document.getElementById('side')); out.railShown = vis(document.getElementById('rail'))
  out.text = document.getElementById('app').innerText
  return out
})()`
const coverNeck = `(() => { const d = document.createElement('div'); d.id = 'x-cover'; d.className = 'ik-sheet is-over'; d.style.cssText = 'top:0;left:40%;width:60%;height:100%;transform:none;max-height:none'; document.body.append(d); return true })()`
const shrink = `(() => { const el = document.querySelector('[data-k=slower]'); el.style.cssText = 'min-height:30px;height:30px;min-width:30px;width:30px'; return true })()`
const press = k => `(() => { const el = document.querySelector('[data-k="${k}"]'); if (!el) return false; el.click(); return true })()`

const site = await serve(), after = {made: new Date().toISOString(), states: {}}
const bySize = {}
for (const s of SHOTS) (bySize[s[1]] ||= []).push(s)
for (const [size, shots] of Object.entries(bySize)) {
  const [w, h] = SIZES[size], chrome = await launch({width: w, height: h}), phone = w < 900
  try {
    for (const [nm, , query] of shots) {
      const page = await open(chrome, site, size, query), r = await page.eval(probe)
      const write = /mode=write/.test(query), night = /theme=dark/.test(query), open2 = write || /side=/.test(query)
      const tag = `${nm} ${w}×${h}`
      const bad = []
      if (page.errors.length) bad.push('page errors: ' + page.errors.slice(0, 2).join(' | '))
      if (!r.fonts.every(Boolean)) bad.push('fonts not loaded')
      if (r.overflowX > 0 || r.overflowY > 0) bad.push(`the page scrolls by ${r.overflowX}×${r.overflowY}`)
      if (!r.neck.onScreen || r.neck.reachable < 1) bad.push(`neck on screen ${r.neck.onScreen}, reachable ${r.neck.reachable}`)
      if (r.neck.markers < 12 || r.neck.clipped) bad.push(`neck markers ${r.neck.markers}, clipped ${r.neck.clipped}`)
      if (r.primary.length !== 1) bad.push(`filled keys: ${r.primary.join(', ') || 'none'}`)
      if (r.foreign.length) bad.push('not kit primitives: ' + r.foreign.join(', '))
      if (r.unnamed) bad.push(`${r.unnamed} controls without a name`)
      if (r.small.length) bad.push('under 44: ' + r.small.join(', '))
      if (r.offscreen.length) bad.push('off the screen: ' + r.offscreen.join(', '))
      if (r.cut.length) bad.push('words cut: ' + r.cut.join(', '))
      if (r.spill.length) bad.push('spilling: ' + r.spill.join(', '))
      if (r.strayType.length) bad.push('type sizes outside the eight: ' + r.strayType.join(', '))
      if (phone && r.sideShown !== open2) bad.push(`inspector shown ${r.sideShown}, expected ${open2}`)
      if (phone && r.railShown === open2) bad.push('places and inspector both on a phone')
      if (!phone && !r.sideShown) bad.push('inspector missing on a desk')
      if (/!|\bpractis/.test(r.text)) bad.push('an exclamation mark or UK spelling on screen')
      ok(!bad.length, tag, bad.length ? bad.join('; ') : `neck ${r.neck.width}×${r.neck.height} from y ${r.neck.top}, ${Math.round(r.neck.share * 100)}% of the screen; ${r.controls} controls${r.standins ? `, ${r.standins} stand-in` : ''}`)
      after.states[nm] = {screen: r.screen, query, neck: r.neck, controls: r.controls, aboveNeck: r.aboveNeck, standins: r.standins, night}
      if (args.has('--frames')) await page.shot(path.join(here, 'frames', `after-${nm}.jpg`), {format: 'jpeg', quality: 86})
      await page.close()
    }
    // every prototype home named in where.json exists at this size
    const missing = []
    const want = [...where.controls.filter(c => c.k && !(phone && c.desk)).map(c => [phone && c.phoneK ? c.phoneK : c.k, (phone ? c.phoneState : '') || c.state || '']), ...where.menus.filter(c => c.k).map(c => [c.k, c.state || '']), ...where.sheets.flatMap(s => s.needs.map(k => [k, s.state]))]
    const byState = {}
    for (const [k, st] of want) (byState[st] ||= new Set()).add(k)
    for (const [st, ks] of Object.entries(byState)) {
      const page = await open(chrome, site, size, st)
      const found = await page.eval(`(${JSON.stringify([...ks])}).filter(k => ![...document.querySelectorAll('[data-k="' + CSS.escape(k) + '"]')].some(el => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 }))`)
      for (const k of found) missing.push(`${k} (${st || 'play'})`)
      await page.close()
    }
    ok(!missing.length, `${size}: every home named in where.json is on the page`, missing.length ? 'missing: ' + missing.join(', ') : `${want.length} places looked up`)

    // by hand: the path in the roadmap's golden example, driven by clicks
    if (size === 'desk' || size === 'phone') {
      const page = await open(chrome, site, size, ''), steps = []
      const st = async () => page.eval(`({mode: document.body.dataset.mode, chart: [...document.querySelectorAll('.jp-bar .ik-figure')].map(e => e.textContent), cur: [...document.querySelectorAll('.jp-bar')].findIndex(e => e.getAttribute('aria-current')), cue: document.getElementById('cue').innerText, side: document.getElementById('side').innerText, focus: document.activeElement && document.activeElement.dataset.k, play: document.querySelector('[data-k=play]').getAttribute('aria-label'), out: document.querySelectorAll('#board .nk-out').length, undo: !!document.querySelector('[data-k=undo]:not(:disabled)')})`)
      await page.eval(press('mode:write')); let s = await st(); steps.push(s.mode === 'write' && s.focus === 'mode:write')
      await page.eval(press('bar:3')); s = await st(); steps.push(s.cur === 3 && /Bar 4 is F\./.test(s.side))
      await page.eval(press('ch:Fm')); s = await st(); steps.push(s.chart[3] === 'Fm' && /A down to A♭/.test(s.side) && s.out >= 2 && s.undo)
      const neckAfter = await page.eval(probe); steps.push(neckAfter.neck.reachable === 1 && neckAfter.neck.onScreen)
      await page.eval(press('undo')); s = await st(); steps.push(s.chart[3] === 'F' && s.out === 0)
      await page.eval(press('mode:play')); await page.eval(`window.__jam.state.tempo = 240`); await page.eval(press('play')); s = await st(); steps.push(s.play === 'Stop' && s.cur === 3)
      await page.sleep(1250); s = await st(); steps.push(s.cur === 0 && /^C:/.test(s.cue))
      await page.eval(press('play')); s = await st(); steps.push(s.play === 'Play')
      await page.eval(press('song')); steps.push((await page.eval(`document.body.dataset.side`)) === 'tracks' && (await page.eval(probe)).neck.reachable === 1)
      await page.send('Input.dispatchKeyEvent', {type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27}); steps.push((await page.eval(`document.body.dataset.side`)) === '')
      ok(steps.every(Boolean), `${size}: Write, bar 4, F to Fm, Undo, Play, Stop, track list, Escape`, steps.every(Boolean) ? 'the neck stayed whole and reachable throughout' : 'steps ' + steps.map((v, i) => v ? '' : i + 1).filter(Boolean).join(', ') + ' failed')
      // the checks can fail: cover the neck, shrink a key
      await page.eval(coverNeck); const c1 = await page.eval(probe)
      await page.eval(`document.getElementById('x-cover').remove()`); await page.eval(shrink); const c2 = await page.eval(probe)
      ok(c1.neck.reachable < 1 && c2.small.length === 1, `${size}: the checks can fail`, `a sheet over the neck reads ${c1.neck.reachable}; a 30 px key is reported as ${c2.small[0] || 'nothing'}`)
      await page.close()
    }
  } finally { await chrome.close() }
}
ok(!site.refused.size, 'nothing asked for a file outside the allowlist', [...site.refused].join(', '))
site.close()

// ---------------------------------------------------------------- 4 · against today
const cues = [['C', 'G', 'Keep G. Move C down to B and E down to D.'], ['G', 'Am', 'Move G up to A, B up to C and D up to E.'], ['Am', 'F', 'Keep A and C. Move E up to F.'], ['F', 'C', 'Keep C. Move F down to E and A down to G.'], ['Am', 'Fm', 'Keep C. Move E up to F and A down to A♭.'], ['Fm', 'C', 'Keep C. Move F down to E and A♭ down to G.']]
{
  const chrome = await launch({width: 800, height: 600}), site2 = await serve()
  try { const page = await open(chrome, site2, 'desk', ''); const got = await page.eval(`(${JSON.stringify(cues)}).map(([a, b]) => window.__jam.cueLine(a, b))`); ok(cues.every((c, i) => c[2] === got[i]), 'the cue names what stays and what moves', cues.map((c, i) => c[2] === got[i] ? '' : `${c[0]}→${c[1]}: ${got[i]}`).filter(Boolean).join(' | ') || `${cues.length} changes, written out by hand and compared`); await page.close() }
  finally { await chrome.close(); site2.close() }
}
const A = after.states, B = before.sizes
const pct = x => Math.round(x * 100) + '%'
ok(A['desk-play'].neck.share > B.desk.neck.shareOfScreen && A['phone-play'].neck.share > B.phone.neck.shareOfScreen, 'the neck gets more of the screen than today', `desk ${pct(B.desk.neck.shareOfScreen)} → ${pct(A['desk-play'].neck.share)}; phone ${pct(B.phone.neck.shareOfScreen)} → ${pct(A['phone-play'].neck.share)}`)
ok(A['desk-play'].neck.top < B.desk.neck.top && A['phone-play'].neck.top < B.phone.neck.top, 'the neck starts higher than today', `desk y ${B.desk.neck.top} → ${A['desk-play'].neck.top}; phone y ${B.phone.neck.top} → ${A['phone-play'].neck.top}`)
ok(before.sheets.build.desk.neckCovered > 0.5 && before.sheets.build.phone.neckCovered === 1 && A['desk-write'].neck.reachable === 1 && A['phone-write'].neck.reachable === 1, 'editing leaves the neck in view', `today Build covers ${pct(before.sheets.build.desk.neckCovered)} of it on a desk and ${pct(before.sheets.build.phone.neckCovered)} on a phone, and blocks the rest; in Write nothing covers it`)
note('controls under 44 px', `today ${B.desk.under44.length} of ${B.desk.controlsOnFirstScreen} on a desk and ${B.phone.under44.length} of ${B.phone.controlsOnFirstScreen} on a phone; prototype 0`)
note('controls on the first screen', `desk ${B.desk.controlsOnFirstScreen} → ${A['desk-play'].controls} (Play) and ${A['desk-write'].controls} (Write): three closed menus became visible choices; phone ${B.phone.controlsOnFirstScreen} → ${A['phone-play'].controls} (Play)`)
ok(A['desk-play'].aboveNeck < B.desk.controlsAboveNeck && A['phone-play'].aboveNeck < B.phone.controlsAboveNeck, 'fewer controls stand between the top of the screen and the neck', `desk ${B.desk.controlsAboveNeck} → ${A['desk-play'].aboveNeck}; phone ${B.phone.controlsAboveNeck} → ${A['phone-play'].aboveNeck}`)
if (args.has('--frames')) fs.writeFileSync(path.join(here, 'after.json'), JSON.stringify(after, null, 1) + '\n')

console.log(lines.join('\n'))
console.log(`\n${lines.filter(l => l.startsWith('pass')).length} of ${lines.filter(l => !l.startsWith('note')).length} pass`)
process.exit(failed ? 1 : 0)
