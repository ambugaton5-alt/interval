// Build one self-contained specimen.html from a harvest (data.json + img/).
//   node dev/design/specimen/page.mjs [harvestDir] [outFile]
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const dir = path.resolve(process.argv[2] || path.join(here, 'out'))
const outFile = path.resolve(process.argv[3] || path.join(dir, 'specimen.html'))
const data = JSON.parse(fs.readFileSync(path.join(dir, 'data.json'), 'utf8'))
const img = name => {
  const p = path.join(dir, 'img', name)
  return fs.existsSync(p) ? 'data:image/webp;base64,' + fs.readFileSync(p).toString('base64') : ''
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]))
const sceneName = Object.fromEntries(data.scenes.map(s => [s.id, s.name]))
const num = n => n.toLocaleString('en-US')
const keys = o => Object.keys(o || {})
const sortNum = o => keys(o).map(Number).sort((a, b) => a - b)

// ---- colour helpers ---------------------------------------------------------------------
const rgba = s => {
  let m = /rgba?\(([^)]+)\)/.exec(s || '')
  if (m) { const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return {r: p[0], g: p[1], b: p[2], a: p[3] ?? 1} }
  m = /color\(srgb ([^)]+)\)/.exec(s || '')          // what color-mix() computes to
  if (m) { const p = m[1].split(/[\s/]+/).filter(Boolean).map(Number); return {r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p[3] ?? 1} }
  return null
}
const hex = s => { const c = rgba(s); if (!c) return String(s).replace(/(\.\d\d)\d+/g, '$1'); const h = '#' + [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); return c.a < 1 ? `${h} ${Math.round(c.a * 100)}%` : h }
const hue = s => { const c = rgba(s); if (!c) return 999; const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b), d = mx - mn; if (d < 12) return -1 + (mx / 255) * 0.5
  const h = mx === c.r ? ((c.g - c.b) / d) % 6 : mx === c.g ? (c.b - c.r) / d + 2 : (c.r - c.g) / d + 4; return ((h * 60) + 360) % 360 }

// ---- treatments -------------------------------------------------------------------------
const KINDS = [
  ['button', 'Buttons', 'Anything pressed to make something happen.'],
  ['segment', 'Segments and tabs', 'One choice out of a row.'],
  ['chip', 'Chips and pills', 'Pressable chips: filters, pickers, the key chip.'],
  ['label', 'Labels drawn as chips', 'Look like chips, cannot be pressed.'],
  ['nav', 'Navigation', 'The rail and anything else inside a nav.'],
  ['link', 'Text links', 'Links with no fill and no outline.'],
  ['field', 'Fields', 'Text inputs and selects.'],
  ['toggle', 'Toggles', 'Checkboxes, radios and switches.'],
  ['slider', 'Sliders', 'Range inputs.'],
  ['surface', 'Cards, sheets and bars', 'Every box the app draws: a fill, an outline or a shadow around other things.'],
]
const groups = data.groups.filter(g => g.rep && img(`${g.id}-day.webp`))
const unshown = data.groups.length - groups.length
const specOf = g => {
  const s = g.st, bits = []
  if (s.fs) bits.push(`${s.fs}px/${s.fw}${s.tt ? ' ' + s.tt : ''}`)
  bits.push(`radius ${s.br >= 500 ? 'full' : s.br}`)
  const hs = sortNum(g.heights)
  if (g.kind !== 'surface') bits.push(`height ${hs.length > 4 ? hs[0] + '–' + hs[hs.length - 1] + ` (${hs.length} sizes)` : hs.join(', ')}`)
  bits.push(s.bg === 'none' ? 'no fill' : 'fill ' + hex(s.bg).replace(' +image', ' + image'))
  if (s.bd !== 'none') bits.push('line ' + s.bd.replace(/rgba?\([^)]+\)/, m => hex(m)))
  if (s.sh !== 'none') bits.push(`shadow ×${s.sh.split(/,(?![^(]*\))/).length}`)
  return bits.join(' · ')
}
const tile = g => {
  const where = keys(g.scenes).map(id => sceneName[id] || id)
  const cls = Object.entries(g.classes).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([c]) => c)
  const flags = [g.on ? `${g.on} selected` : '', g.off ? `${g.off} disabled` : ''].filter(Boolean).join(', ')
  return `<figure class="tile ${g.kind === 'surface' ? 'wide' : ''}">
  <div class="pair"><div class="day"><img loading="lazy" src="${img(`${g.id}-day.webp`)}" alt=""></div><div class="night"><img loading="lazy" src="${img(`${g.id}-night.webp`)}" alt=""></div></div>
  <figcaption><b>×${g.count}</b> in ${where.length} view${where.length === 1 ? '' : 's'}${flags ? ` <i>(${flags})</i>` : ''}
  <code>${esc(cls.join('  ·  '))}</code><span>${esc(specOf(g))}</span><span class="where">${esc(where.slice(0, 6).join(', '))}${where.length > 6 ? ', …' : ''}</span></figcaption></figure>`
}
const section = ([kind, title, blurb]) => {
  const list = groups.filter(g => g.kind === kind).sort((a, b) => b.count - a.count)
  if (!list.length) return ''
  const all = data.groups.filter(g => g.kind === kind)
  const total = all.reduce((n, g) => n + g.count, 0)
  const heights = new Set(all.flatMap(g => keys(g.heights)))
  const once = all.filter(g => g.count === 1).length
  return `<section id="${kind}"><h2>${title} <small>${all.length} treatments</small></h2>
  <p class="blurb">${blurb} ${num(total)} on screen across the views${kind === 'surface' ? '' : `, in ${heights.size} different heights`}. ${once} treatment${once === 1 ? ' appears' : 's appear'} exactly once.</p>
  <div class="tiles">${list.map(tile).join('\n')}</div></section>`
}

// ---- census ----------------------------------------------------------------------------
const day = data.census.day, night = data.census.night
const sizes = sortNum(day.size)
const typeLadder = sizes.map(s => `<div class="rung"><span class="n">${s}px</span><span class="s" style="font-size:${s}px">Where does the scale live?</span><span class="c">×${num(day.size[s])}</span></div>`).join('')
const radii = sortNum(day.radius)
const radiusRow = radii.map(r => `<div class="rad"><i style="border-radius:${Math.min(r, 40)}px"></i><span>${r >= 500 ? 'full' : r}</span><em>×${num(day.radius[r])}</em></div>`).join('')
const shadows = Object.entries(day.shadow).sort((a, b) => b[1] - a[1])
const shadowRow = shadows.map(([s, n]) => `<div class="shd"><i style="box-shadow:${esc(s)}"></i><em>×${num(n)}</em></div>`).join('')
const swatches = (map, limit = 400) => Object.entries(map || {}).sort((a, b) => hue(a[0]) - hue(b[0]) || b[1] - a[1]).slice(0, limit)
  .map(([c, n]) => `<div class="sw" title="${esc(hex(c))} ×${n}"><i style="background:${esc(c)}"></i><span>${esc(hex(c))}</span><em>×${num(n)}</em></div>`).join('')
const padRow = sortNum(day.pad).map(p => `<span class="pad"><i style="width:${Math.min(p, 64)}px"></i>${p}</span>`).join('')

// ---- tokens ----------------------------------------------------------------------------
const tokens = data.css.tokens, tokensNight = data.css.tokensNight || {}
const ns = name => { const m = /^--([a-z0-9]+)/i.exec(name); return m ? m[1] : '?' }
const byNs = {}
for (const name of keys(data.css.varDecls)) (byNs[ns(name)] ||= []).push(name)
const nsList = Object.entries(byNs).sort((a, b) => b[1].length - a[1].length)
const isColor = v => /^(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|oklch\(|oklab\(|color\(|color-mix\()/i.test(v || '')
const tokenBlock = ([space, names]) => {
  const rows = names.sort().map(name => {
    const d = tokens[name], n = tokensNight[name]
    if (isColor(d)) return `<div class="tok"><i style="background:${esc(d)}"></i><i class="n" style="background:${esc(n || d)}"></i><code>${esc(name)}</code></div>`
    return `<div class="tok plain"><code>${esc(name)}</code><span>${esc((d || '').slice(0, 60))}</span></div>`
  })
  const colors = names.filter(n => isColor(tokens[n])).length
  return `<details><summary><b>--${esc(space)}-*</b> ${names.length} names, ${colors} of them colours</summary><div class="toks">${rows.join('')}</div></details>`
}

// ---- scenes ----------------------------------------------------------------------------
const places = [...new Set(data.scenes.map(s => s.place))]
const atlas = places.map(place => `<h3>${place}</h3><div class="atlas">${data.scenes.filter(s => s.place === place).map(s =>
  `<figure><div class="pair"><img loading="lazy" src="${img(`scene-${s.id}-day.webp`)}" alt="${esc(s.name)}, day"><img loading="lazy" src="${img(`scene-${s.id}-night.webp`)}" alt="${esc(s.name)}, night"></div><figcaption><b>${esc(s.name)}</b> <code>${esc(s.hash)}</code> · ${s.items} controls and boxes · ${num(s.nodes)} visible nodes</figcaption></figure>`).join('')}</div>`).join('')

const count = kind => data.groups.filter(g => g.kind === kind).length
const pressable = ['button', 'segment', 'chip', 'nav', 'link'].reduce((n, k) => n + count(k), 0)
const made = new Date(data.made)
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Interval specimen: before the kit</title>
<style>
:root{--ink:#1d1c1a;--soft:#6b675f;--line:#d9d5cc;--page:#f4f2ed;--card:#fff;--day:#ebe9e4;--night:#1f1e1d}
*{box-sizing:border-box}body{margin:0;background:var(--page);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
header,main{max-width:1280px;margin:0 auto;padding:0 28px}header{padding-top:44px}
h1{font:600 34px/1.15 Georgia,"Times New Roman",serif;margin:0 0 10px;text-wrap:balance}
h2{font:600 24px/1.2 Georgia,serif;margin:56px 0 6px;padding-top:18px;border-top:2px solid var(--ink)}h2 small{font:500 14px system-ui;color:var(--soft);margin-left:10px}
h3{font:600 15px system-ui;margin:26px 0 10px;color:var(--soft);text-transform:uppercase;letter-spacing:.06em}
p{max-width:74ch;margin:0 0 12px}.blurb{color:var(--soft)}
code{font:12px/1.4 ui-monospace,Consolas,monospace}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:26px 0 8px}
.facts div{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:12px 14px}.facts b{display:block;font:600 28px/1.1 Georgia,serif;font-variant-numeric:tabular-nums}.facts span{font-size:13px;color:var(--soft)}
nav.toc{position:sticky;top:0;z-index:5;background:var(--page);border-bottom:1px solid var(--line);margin-top:22px}
nav.toc div{max-width:1280px;margin:0 auto;padding:10px 28px;display:flex;gap:16px;flex-wrap:wrap;font-size:13px}nav.toc a{color:var(--ink);text-decoration:none;border-bottom:1px solid var(--line)}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;grid-auto-flow:dense}
.tile{margin:0;background:var(--card);border:1px solid var(--line);border-radius:10px;overflow:hidden;display:flex;flex-direction:column}.tile.wide{grid-column:span 2}
.pair{display:grid;grid-template-columns:1fr 1fr}.pair>div{display:grid;place-items:center;min-height:74px;padding:6px;overflow:hidden}.pair .day{background:var(--day)}.pair .night{background:var(--night)}
.tile img{max-width:100%;max-height:170px;zoom:.5}.tile.wide img{zoom:1;max-height:240px;max-width:100%;object-fit:contain}
figcaption{padding:9px 12px 11px;font-size:13px;display:flex;flex-direction:column;gap:3px;border-top:1px solid var(--line)}figcaption i{color:var(--soft);font-style:normal}
figcaption code{color:#7a3b12;word-break:break-word}figcaption span{color:var(--soft);font-size:12.5px}figcaption .where{color:#8d897f}
.rung{display:grid;grid-template-columns:70px 1fr 70px;align-items:baseline;gap:10px;border-bottom:1px solid var(--line);padding:3px 0;overflow:hidden;white-space:nowrap}.rung .n,.rung .c{font:12px ui-monospace,monospace;color:var(--soft)}.rung .c{text-align:right}.rung .s{font-family:Georgia,serif;line-height:1.15}
.row{display:flex;flex-wrap:wrap;gap:10px}
.rad{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12px}.rad i{width:56px;height:56px;border:2px solid var(--ink);background:var(--card)}.rad em,.shd em,.sw em{color:var(--soft);font-style:normal;font-size:11px}
.shd{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 10px 4px}.shd i{width:92px;height:52px;border-radius:10px;background:#f7f5f1}
.sw{width:92px;font:11px ui-monospace,monospace}.sw i{display:block;height:34px;border-radius:6px;border:1px solid rgba(0,0,0,.12)}.sw span{display:block;margin-top:2px}
.nightbox{background:var(--night);color:#ddd;padding:14px;border-radius:10px}.nightbox .sw i{border-color:rgba(255,255,255,.18)}.nightbox .sw em{color:#aaa}
.pad{display:inline-flex;align-items:center;gap:6px;font:12px ui-monospace,monospace;margin:0 12px 6px 0}.pad i{display:inline-block;height:12px;background:#c9452b}
details{background:var(--card);border:1px solid var(--line);border-radius:10px;margin:8px 0;padding:10px 14px}summary{cursor:pointer}summary b{font-family:ui-monospace,monospace}
.toks{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:4px 14px;margin-top:10px}.tok{display:flex;align-items:center;gap:6px;min-width:0}.tok i{flex:none;width:22px;height:22px;border-radius:4px;border:1px solid rgba(0,0,0,.15)}.tok i.n{margin-left:-4px}.tok code{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tok.plain span{color:var(--soft);font:11px ui-monospace,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.atlas{display:grid;grid-template-columns:repeat(auto-fill,minmax(560px,1fr));gap:14px}.atlas figure{margin:0;background:var(--card);border:1px solid var(--line);border-radius:10px;overflow:hidden}.atlas .pair img{width:100%;display:block}
footer{max-width:1280px;margin:60px auto 40px;padding:0 28px;color:var(--soft);font-size:13px}
@media (max-width:700px){.tile.wide{grid-column:auto}.atlas{grid-template-columns:1fr}}
</style></head><body>
<header>
<h1>Interval, before the kit</h1>
<p>Every distinct control, box and style value the app puts on screen today, by day and by night. Nothing here is designed: it is measured from the running app at ${data.viewport[0]} × ${data.viewport[1]}, across ${data.scenes.length} views, on ${made.toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'})}. Two things count as the same treatment only if their type, colours, outline, corner and shadow all match.</p>
<div class="facts">
<div><b>${pressable}</b><span>ways to draw something you press</span></div>
<div><b>${count('button')}</b><span>button treatments</span></div>
<div><b>${count('surface')}</b><span>card, sheet and bar treatments</span></div>
<div><b>${sizes.length}</b><span>type sizes on screen</span></div>
<div><b>${radii.length}</b><span>corner radii on screen</span></div>
<div><b>${shadows.length}</b><span>shadows on screen</span></div>
<div><b>${keys(day.ink).length}</b><span>text colours by day</span></div>
<div><b>${keys(day.fill).length}</b><span>fill colours by day</span></div>
<div><b>${num(data.css.varNames)}</b><span>CSS variables in ${nsList.length} namespaces</span></div>
</div>
<p class="blurb">The target in the roadmap is one kit: about five primitives, eight type sizes, four radii and three elevations. This page is the picture to hold the new kit against.</p>
</header>
<nav class="toc"><div>${KINDS.filter(([k]) => count(k)).map(([k, t]) => `<a href="#${k}">${t} (${count(k)})</a>`).join('')}<a href="#type">Type</a><a href="#colour">Colour</a><a href="#shape">Corners, shadows, spacing</a><a href="#tokens">Variables</a><a href="#views">The views</a></div></nav>
<main>
${KINDS.map(section).join('\n')}
<section id="type"><h2>Type <small>${sizes.length} sizes on screen, ${keys(data.css.fontSize).length} written in the CSS</small></h2>
<p class="blurb">Each size as it is used, with how many text elements carry it. Families on screen: ${Object.entries(day.family).sort((a, b) => b[1] - a[1]).map(([f, n]) => `${esc(f)} (${num(n)})`).join(', ')}. Weights: ${Object.entries(day.weight).sort((a, b) => b[1] - a[1]).map(([f, n]) => `${f} (${num(n)})`).join(', ')}.</p>
${typeLadder}</section>
<section id="colour"><h2>Colour <small>what is actually painted</small></h2>
<h3>Text, by day (${keys(day.ink).length})</h3><div class="row">${swatches(day.ink)}</div>
<h3>Fills, by day (${keys(day.fill).length})</h3><div class="row">${swatches(day.fill)}</div>
<h3>Outlines, by day (${keys(day.line).length})</h3><div class="row">${swatches(day.line)}</div>
<div class="nightbox"><h3 style="color:#bbb;margin-top:0">Text, by night (${keys(night.ink).length})</h3><div class="row">${swatches(night.ink)}</div>
<h3 style="color:#bbb">Fills, by night (${keys(night.fill).length})</h3><div class="row">${swatches(night.fill)}</div>
<h3 style="color:#bbb">Outlines, by night (${keys(night.line).length})</h3><div class="row">${swatches(night.line)}</div></div></section>
<section id="shape"><h2>Corners, shadows, spacing</h2>
<h3>Corner radii (${radii.length})</h3><div class="row">${radiusRow}</div>
<h3>Shadows by day (${shadows.length}), most used first</h3><div class="row">${shadowRow}</div>
<h3>Padding values (${keys(day.pad).length}) and gaps (${keys(day.gap).length})</h3><div>${padRow}</div></section>
<section id="tokens"><h2>Variables <small>${num(data.css.varNames)} names · ${num(data.css.rules)} rules in ${data.css.sheets} style sheets · ${data.css.important} !important</small></h2>
<p class="blurb">Grouped by prefix. Each colour shows its day value, then its night value. A namespace is a token system someone started.</p>
${nsList.map(tokenBlock).join('')}</section>
<section id="views"><h2>The views <small>day beside night</small></h2>${atlas}</section>
</main>
<footer>Made by <code>dev/design/specimen/harvest.mjs</code> and <code>page.mjs</code>. ${unshown ? `${unshown} treatments had no element that could be photographed in both themes and are counted but not pictured. ` : ''}Hover, focus and pressed states are not captured: this is every resting state. Counts are of elements visible in each view as it opens, plus one opened sheet per shell control.${data.errors.length ? ` The page logged ${data.errors.length} console error(s) during the run.` : ' No console errors during the run.'}</footer>
</body></html>`
fs.writeFileSync(outFile, html)
console.log(`${path.relative(process.cwd(), outFile)}  ${(html.length / 1048576).toFixed(2)} MB  ·  ${groups.length} treatments pictured, ${unshown} counted only`)
