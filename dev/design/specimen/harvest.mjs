// Harvest the "before" specimen: every distinct control, surface and style value the
// running app actually puts on screen, by day and by night.
//
//   node dev/design/specimen/harvest.mjs [outDir]      (default: dev/design/specimen/out)
//   node dev/design/specimen/page.mjs [outDir]         builds specimen.html from it
//
// Reads the app from the repository root through a private static server and a fresh
// Chrome profile. It changes no source file and touches no saved session.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {serveStatic, launch} from './cdp.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../../..')
const out = path.resolve(process.argv[2] || path.join(here, 'out'))
const W = 1440, H = 900

// One entry per screen a player can reach. `click` presses a visible control by its
// text, aria-label or title after the route has settled; `steps` presses several in turn.
export const SCENES = [
  {id: 'stand', place: 'Stand', name: 'Stand (home)', route: '#/stand'},
  // The first visit opens a welcome card over a dimmed page. `dim` lets a later view retake any picture taken through the veil.
  {id: 'neck-first', place: 'Fretboard', name: 'Neck, first visit', route: '#/fretboard', dim: true},
  {id: 'neck-start', place: 'Fretboard', name: 'Neck, where to start', route: '#/fretboard', click: ['Guitar'], dim: true},
  {id: 'neck', place: 'Fretboard', name: 'Neck', route: '#/fretboard', steps: [['Guitar'], ['Explore the fretboard']]},
  {id: 'string', place: 'Fretboard', name: 'One string', route: '#/fretboard/string'},
  {id: 'boxes', place: 'Fretboard', name: 'Boxes', route: '#/fretboard/boxes'},
  {id: 'chords', place: 'Fretboard', name: 'Chords', route: '#/fretboard/chords'},
  {id: 'intervals', place: 'Fretboard', name: 'Intervals', route: '#/fretboard/intervals'},
  {id: 'modes', place: 'Fretboard', name: 'Modes', route: '#/fretboard/modes'},
  {id: 'circle', place: 'Fretboard', name: 'Harmony · Circle', route: '#/fretboard/keys'},
  {id: 'common', place: 'Fretboard', name: 'Common tones', route: '#/fretboard/common'},
  {id: 'guide', place: 'Fretboard', name: 'Guide tones', route: '#/fretboard/guide'},
  {id: 'explain', place: 'Fretboard', name: 'Voice-leading lines', route: '#/fretboard/explain'},
  {id: 'build', place: 'Fretboard', name: 'Build', route: '#/fretboard/build'},
  {id: 'library', place: 'Library', name: 'Lessons', route: '#/library'},
  {id: 'reference', place: 'Library', name: 'Reference', route: '#/library', click: ['Reference']},
  {id: 'chordbook', place: 'Library', name: 'Chord book', route: '#/library/chords'},
  {id: 'terms', place: 'Library', name: 'Terms', route: '#/library/terms'},
  {id: 'reading', place: 'Library', name: 'A lesson (B03)', route: '#/library/B03'},
  {id: 'practice', place: 'Practice', name: 'Practice', route: '#/practice'},
  {id: 'drill', place: 'Practice', name: 'A drill (Note Finder)', route: '#/practice/find-note'},
  {id: 'jam', place: 'Jam', name: 'Jam', route: '#/jam'},
  {id: 'jam-change', place: 'Jam', name: 'Jam · Change', route: '#/jam', click: ['Backing track:']},
  {id: 'jam-build', place: 'Jam', name: 'Jam · Build', route: '#/jam', click: ['Build']},
  {id: 'keychip', place: 'Shell', name: 'Key and instrument', route: '#/stand', click: ['Key:']},
  {id: 'metronome', place: 'Shell', name: 'Metronome', route: '#/stand', click: ['Pulse:']},
  {id: 'tuner', place: 'Shell', name: 'Tuner', route: '#/stand', click: ['Tuner']},
  {id: 'find', place: 'Shell', name: 'Find', route: '#/stand', click: ['Find']},
  {id: 'settings', place: 'Shell', name: 'Settings', route: '#/stand', click: ['Settings']},
]

// ---- runs inside the page -------------------------------------------------------------
function collect() {
  const VW = innerWidth
  const NONE = 'rgba(0, 0, 0, 0)'
  const pathOf = el => {
    const parts = []
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      parts.unshift(`${e.tagName.toLowerCase()}:nth-child(${[...e.parentElement.children].indexOf(e) + 1})`)
    }
    return 'body>' + parts.join('>')
  }
  const shown = el => {
    if (!el.checkVisibility({opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true})) return null
    if (el.closest('[aria-hidden="true"],[inert],[hidden]')) return null
    const r = el.getBoundingClientRect()
    if (r.width < 4 || r.height < 4 || r.right <= 0 || r.left >= VW) return null
    return r
  }
  const px = v => Math.round(parseFloat(v) * 100) / 100
  const style = (el, cs) => {
    const bw = px(cs.borderTopWidth), bbw = px(cs.borderBottomWidth)
    return {
      // The first family is often a three-glyph accidentals font; name the face the words are set in.
      ff: (cs.fontFamily.split(',').map(f => f.replace(/["']/g, '').trim()).find(f => !/accidentals/i.test(f)) || '').trim(),
      fs: px(cs.fontSize), fw: cs.fontWeight, tt: cs.textTransform === 'none' ? '' : cs.textTransform,
      col: cs.color,
      bg: (cs.backgroundColor === NONE ? 'none' : cs.backgroundColor) + (cs.backgroundImage !== 'none' ? ' +image' : ''),
      bd: bw > 0 && cs.borderTopStyle !== 'none' ? `${bw}px ${cs.borderTopStyle} ${cs.borderTopColor}`
        : bbw > 0 && cs.borderBottomStyle !== 'none' ? `bottom ${bbw}px ${cs.borderBottomStyle} ${cs.borderBottomColor}` : 'none',
      br: px(cs.borderTopLeftRadius), sh: cs.boxShadow,
    }
  }
  const INTERACTIVE = 'button,a[href],[role=button],[role=tab],[role=radio],[role=switch],[role=checkbox],[role=option],[role=menuitem],input,select,textarea,summary'
  const cls = el => (typeof el.className === 'string' ? el.className : el.getAttribute('class') || '').trim()
  const kindOf = (el, st) => {
    const tag = el.tagName, role = el.getAttribute('role') || '', c = cls(el)
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
      const t = el.type
      return t === 'range' ? 'slider' : t === 'checkbox' || t === 'radio' ? 'toggle' : 'field'
    }
    if (role === 'switch' || role === 'checkbox') return 'toggle'
    if (el.closest('nav') && !el.closest('main')) return 'nav'
    if (role === 'tab' || role === 'radio' || el.closest('[role=tablist],[role=radiogroup]') || /(^|[\s_-])(seg|segs|tab|tabs|switch)([\s_-]|$)/.test(c)) return 'segment'
    if (/chip|pill|badge|\btag\b/.test(c)) return 'chip'
    if (tag === 'A' && st.bg === 'none' && st.bd === 'none') return 'link'
    return 'button'
  }
  const items = []
  const seen = new Set()
  for (const el of document.querySelectorAll(INTERACTIVE)) {
    const r = shown(el); if (!r) continue
    const cs = getComputedStyle(el), st = style(el, cs)
    seen.add(el)
    items.push({
      kind: kindOf(el, st), st, path: pathOf(el), cls: cls(el).slice(0, 90), tag: el.tagName.toLowerCase(),
      text: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 36),
      h: Math.round(r.height), w: Math.round(r.width), pad: `${px(cs.paddingTop)} ${px(cs.paddingLeft)}`,
      x: Math.round(r.left), y: Math.round(r.top),
      on: /true/.test(el.getAttribute('aria-pressed') + el.getAttribute('aria-selected') + el.getAttribute('aria-checked')) || el.hasAttribute('aria-current') || el.checked === true,
      off: el.disabled === true || el.getAttribute('aria-disabled') === 'true',
    })
  }
  // Labels that look like chips but cannot be pressed.
  for (const el of document.querySelectorAll('[class*=chip],[class*=pill],[class*=badge],[class*=kicker],[class*=tag]')) {
    if (seen.has(el) || el.closest(INTERACTIVE) || el.querySelector(INTERACTIVE)) continue
    const r = shown(el); if (!r || r.height > 60 || (el.innerText || '').trim().length > 48 || !(el.innerText || '').trim()) continue
    const cs = getComputedStyle(el), st = style(el, cs)
    if (st.bg === 'none' && st.bd === 'none') continue
    seen.add(el)
    items.push({kind: 'label', st, path: pathOf(el), cls: cls(el).slice(0, 90), tag: el.tagName.toLowerCase(), text: el.innerText.trim().replace(/\s+/g, ' ').slice(0, 36),
      h: Math.round(r.height), w: Math.round(r.width), pad: `${px(cs.paddingTop)} ${px(cs.paddingLeft)}`, x: Math.round(r.left), y: Math.round(r.top)})
  }
  // Surfaces: anything that draws itself as a box (cards, sheets, bars, wells).
  const census = {size: {}, family: {}, weight: {}, radius: {}, shadow: {}, ink: {}, fill: {}, line: {}, pad: {}, gap: {}}
  const bump = (m, k) => { m[k] = (m[k] || 0) + 1 }
  let nodes = 0
  for (const el of document.body.querySelectorAll('*')) {
    if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') continue
    const r = shown(el); if (!r) continue
    nodes++
    const cs = getComputedStyle(el), st = style(el, cs)
    const ownText = [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())
    if (ownText) { bump(census.size, st.fs); bump(census.family, st.ff); bump(census.weight, st.fw); bump(census.ink, st.col) }
    if (st.br > 0) bump(census.radius, Math.min(st.br, 999))
    if (st.sh !== 'none') bump(census.shadow, st.sh)
    if (st.bg !== 'none') bump(census.fill, st.bg.replace(' +image', ''))
    if (st.bd !== 'none') bump(census.line, st.bd.replace(/^bottom /, '').replace(/^[\d.]+px \w+ /, ''))
    for (const v of [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft]) if (parseFloat(v) > 0) bump(census.pad, px(v))
    if (cs.gap !== 'normal' && parseFloat(cs.gap) > 0) bump(census.gap, px(cs.rowGap) || px(cs.columnGap))
    if (seen.has(el) || el.closest(INTERACTIVE)) continue
    if (r.width < 120 || r.height < 44) continue
    const boxed = st.sh !== 'none' || (st.bd !== 'none' && !st.bd.startsWith('bottom') && st.br > 0) || (st.bg !== 'none' && st.br > 0)
    if (!boxed) continue
    items.push({kind: 'surface', st: {...st, ff: '', fs: 0, fw: '', tt: '', col: ''}, path: pathOf(el), cls: cls(el).slice(0, 90), tag: el.tagName.toLowerCase(),
      text: '', h: Math.round(r.height), w: Math.round(r.width), pad: `${px(cs.paddingTop)} ${px(cs.paddingLeft)}`, x: Math.round(r.left), y: Math.round(r.top)})
  }
  return {items, census, nodes, hash: location.hash}
}

function cssCensus() {
  const out = {rules: 0, sheets: document.styleSheets.length, vars: {}, fontSize: {}, radius: {}, shadow: {}, colors: {}, important: 0, layers: new Set()}
  const walk = rules => {
    for (const rule of rules) {
      if (rule.cssRules && rule.cssRules.length && !(rule instanceof CSSStyleRule)) {
        if (rule instanceof CSSLayerBlockRule) out.layers.add(rule.name)
        walk(rule.cssRules)
        continue
      }
      if (!rule.style) continue
      out.rules++
      for (const prop of rule.style) {
        const v = rule.style.getPropertyValue(prop).trim()
        if (rule.style.getPropertyPriority(prop)) out.important++
        if (prop.startsWith('--')) { (out.vars[prop] ||= new Set()).add(v); continue }
        if (prop === 'font-size') out.fontSize[v] = (out.fontSize[v] || 0) + 1
        if (prop === 'border-top-left-radius') out.radius[v] = (out.radius[v] || 0) + 1
        if (prop === 'box-shadow' && v !== 'none') out.shadow[v] = (out.shadow[v] || 0) + 1
        for (const m of v.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) || []) out.colors[m.toLowerCase().replace(/\s+/g, '')] = (out.colors[m] || 0) + 1
      }
      if (rule.cssRules && rule.cssRules.length) walk(rule.cssRules)
    }
  }
  for (const sheet of document.styleSheets) { try { walk(sheet.cssRules) } catch {} }
  const iv = document.querySelector('.iv') || document.documentElement
  const cs = getComputedStyle(iv)
  const tokens = {}
  for (const name of Object.keys(out.vars)) {
    const v = cs.getPropertyValue(name).trim()
    if (v) tokens[name] = v
  }
  return {rules: out.rules, sheets: out.sheets, important: out.important, layers: [...out.layers],
    varNames: Object.keys(out.vars).length, varDecls: Object.fromEntries(Object.entries(out.vars).map(([k, s]) => [k, s.size])),
    fontSize: out.fontSize, radius: out.radius, shadow: Object.keys(out.shadow).length, colorLiterals: Object.keys(out.colors).length, tokens}
}

// ---- the run ----------------------------------------------------------------------------
const keyOf = it => [it.kind, it.st.ff, it.st.fs, it.st.fw, it.st.tt, it.st.col, it.st.bg, it.st.bd, it.st.br, it.st.sh].join('|')
const prefs = theme => `try{localStorage.setItem('interval.prefs.v1', JSON.stringify({spacing:'compressed',haptics:'on',doctrine:1,theme:'${theme}',motion:'reduce'}))}catch(e){}`
const pressJs = labels => `(() => {
  const want = ${JSON.stringify(labels)}
  const els = [...document.querySelectorAll('button,a,[role=tab],[role=button]')].filter(e => e.checkVisibility() && !e.closest('[aria-hidden="true"]'))
  for (const w of want) {
    const say = e => (e.innerText || '').trim().replace(/\\s+/g, ' ').toLowerCase(), lw = w.toLowerCase()
    const hit = els.find(e => say(e) === lw)
      || els.find(e => (e.getAttribute('aria-label') || '').startsWith(w) || (e.title || '').startsWith(w))
      || els.find(e => say(e).startsWith(lw)) || els.find(e => say(e).includes(lw))
    if (hit) { hit.click(); return (hit.innerText || hit.getAttribute('aria-label') || '').trim().slice(0, 40) }
  }
  return null
})()`

fs.mkdirSync(path.join(out, 'img'), {recursive: true})
const site = await serveStatic(root)
// One Chrome per theme: a tab that is not in front paints no frames in headless mode.
const browsers = [await launch({width: W, height: H}), await launch({width: W, height: H})]
const pages = {
  day: await browsers[0].page(null, {init: prefs('light')}),
  night: await browsers[1].page(null, {init: prefs('dark')}),
}
const groups = new Map()            // key -> group
const scenes = []
const census = {day: {}, night: {}}
const merge = (into, from) => { for (const [k, m] of Object.entries(from)) { into[k] ||= {}; for (const [v, n] of Object.entries(m)) into[k][v] = (into[k][v] || 0) + n } }
let css = null, n = 0

try {
  for (const scene of SCENES) {
    const got = {}
    for (const theme of ['day', 'night']) {
      const page = pages[theme]
      await page.goto(`${site.url}?specimen=${scene.id}${scene.route}`)
      await page.wait(`document.querySelector('.iv') && document.querySelector('.iv').dataset.theme === '${theme === 'day' ? 'light' : 'dark'}'`)
      await page.sleep(2600)
      let pressed = null
      for (const step of scene.steps || (scene.click ? [scene.click] : [])) { pressed = await page.eval(pressJs(step)); await page.sleep(1500) }
      got[theme] = await page.eval(`(${collect.toString()})()`)
      got[theme].pressed = pressed
      merge(census[theme], got[theme].census)
      fs.writeFileSync(path.join(out, 'img', `scene-${scene.id}-${theme}.webp`), await page.png({format: 'webp', quality: 72}))
      if (!css && theme === 'day') css = await page.eval(`(${cssCensus.toString()})()`)
      if (theme === 'night' && css && !css.tokensNight) css.tokensNight = (await page.eval(`(${cssCensus.toString()})()`)).tokens
    }
    if ((scene.click || scene.steps) && !got.day.pressed) console.log(`  ! ${scene.id}: nothing to press among`, scene.click || scene.steps)
    const nightByPath = new Map(got.night.items.map(it => [it.path, it]))
    const fresh = []
    for (const it of got.day.items) {
      const key = keyOf(it)
      let g = groups.get(key)
      if (!g) {
        g = {id: 'g' + (++n), kind: it.kind, st: it.st, count: 0, scenes: {}, heights: {}, pads: {}, classes: {}, texts: [], on: 0, off: 0, rep: null}
        groups.set(key, g)
      }
      g.count++; g.scenes[scene.id] = (g.scenes[scene.id] || 0) + 1
      g.heights[it.h] = (g.heights[it.h] || 0) + 1; g.pads[it.pad] = (g.pads[it.pad] || 0) + 1
      const c = it.cls.split(/\s+/).filter(Boolean).slice(0, 3).join(' ') || `<${it.tag}>`
      g.classes[c] = (g.classes[c] || 0) + 1
      if (it.text && g.texts.length < 4 && !g.texts.includes(it.text)) g.texts.push(it.text)
      if (it.on) g.on++; if (it.off) g.off++
      // One picture per treatment: the first that is on screen, has words, and exists at night too.
      const better = !g.rep || (g.rep.dim && !scene.dim) || (!g.rep.inView && it.y >= 0 && it.y + it.h <= H)
      if (better && (!g.shot || (g.rep.dim && !scene.dim)) && nightByPath.has(it.path) && (it.kind === 'surface' || it.text || it.kind === 'slider' || it.kind === 'toggle' || it.kind === 'field')) {
        g.rep = {scene: scene.id, path: it.path, inView: it.y >= 0 && it.y + it.h <= H, night: nightByPath.get(it.path).st, dim: !!scene.dim}
        if (!fresh.includes(g)) fresh.push(g)
      }
    }
    for (const g of fresh) {
      for (const theme of ['day', 'night']) {
        const page = pages[theme]
        const box = await page.eval(`(() => { const e = document.querySelector(${JSON.stringify(g.rep.path)}); if (!e) return null;
          e.scrollIntoView({block: 'center', inline: 'nearest'}); const r = e.getBoundingClientRect(); return {x: r.left, y: r.top, width: r.width, height: r.height} })()`)
        if (!box || box.width < 2) continue
        const big = g.kind === 'surface'
        const m = big ? 10 : 8
        const clip = {x: Math.max(0, box.x - m), y: Math.max(0, box.y - m), width: Math.min(box.width + 2 * m, big ? 560 : 440), height: Math.min(box.height + 2 * m, big ? 340 : 150), scale: big ? 1 : 2}
        try {
          fs.writeFileSync(path.join(out, 'img', `${g.id}-${theme}.webp`), await page.png({clip, format: 'webp', quality: big ? 78 : 88}))
        } catch (e) { console.log(`  ! no picture for ${g.id} (${theme}) in ${scene.id}: ${e.message}`) }
      }
      g.shot = true
    }
    scenes.push({...scene, hash: got.day.hash, pressed: got.day.pressed, nodes: got.day.nodes, items: got.day.items.length})
    console.log(`${scene.id.padEnd(12)} ${String(got.day.items.length).padStart(4)} items  ${String(groups.size).padStart(4)} treatments so far  ${got.day.hash}${got.day.pressed ? '  [pressed ' + got.day.pressed + ']' : ''}`)
  }
  const errors = [...pages.day.errors, ...pages.night.errors]
  const data = {made: new Date().toISOString(), viewport: [W, H], scenes, groups: [...groups.values()], census, css, errors: [...new Set(errors)].slice(0, 20)}
  fs.writeFileSync(path.join(out, 'data.json'), JSON.stringify(data, null, 1))
  const by = {}; for (const g of data.groups) by[g.kind] = (by[g.kind] || 0) + 1
  console.log('treatments by kind', by)
  console.log('on-screen: sizes', Object.keys(census.day.size).length, 'radii', Object.keys(census.day.radius).length, 'shadows', Object.keys(census.day.shadow).length,
    'ink', Object.keys(census.day.ink).length, 'fills', Object.keys(census.day.fill).length, 'paddings', Object.keys(census.day.pad).length)
  console.log('page errors', data.errors.length)
} finally {
  for (const b of browsers) await b.close()
  site.close()
}
