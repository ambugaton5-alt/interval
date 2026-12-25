'use strict'
// Start serve.mjs, then node dev/render/face/map/page.cjs. Each run uses a fresh
// browser profile. order.test.mjs checks the graph. Here we read it back from
// the actual press targets, including every leaf reached by turning a group.
const assert = require('node:assert/strict')
const { chromium } = require(process.env.PW || 'playwright')

async function inBrowser(day) {
  const { mapOf } = await import('/dev/render/face/map/order.js')
  const { signsOf, sizes } = await import('/dev/render/face/signs.js')
  const t = stage.words.t, graph = mapOf(t), all = Object.keys(t)
  const fields = ['before', 'after', 'beside']
  const pic = document.querySelector('#pic'), column = document.querySelector('#idea')
  const pen = document.createElement('canvas').getContext('2d')
  const result = { terms: 0, rigs: 0, views: 0, neighbours: 0, more: 0, notes: 0, faults: 0, smallest: Infinity, errors: [] }
  const require = (ok, message) => { if (!ok) throw Error(message) }
  require(all.length === 320, 'incomplete Library')
  require(stage.state.night === !day && document.documentElement.classList.contains('day') === day, 'wrong light')
  await Promise.all(['FaceSans', 'FaceNews'].map(face => document.fonts.load('500 24px ' + face)))
  await document.fonts.ready

  // Look at the final typesetting. The printing press enlarges small type,
  // and the board fits the paper to the window independently of ideaRoom.
  // Measure the glyphs with the browser, without using the map’s text widths.
  function read() {
    const sheet = stage.board.cur, scale = sheet.ppm, [x0, y0] = sheet.view
    const place = ([x, y]) => ({ x: (x - x0) * scale, y: (y - y0) * scale })
    const { x, y, w, h } = stage.M.idea.pic
    const marks = signsOf(sheet, sizes(scale)).filter(m => m.item && m.key.startsWith('d'))
    for (const m of marks) for (const p of m.prims) {
      const points = p.pts || p.rings?.flat() || (p.p ? [p.p] : [])
      const r = scale * ((p.r || 0) + (p.w || 0) / 2)
      for (const point of points) {
        const q = place(point)
        require(q.x >= x + r && q.y >= y + r && q.x <= x + w - r && q.y <= y + h - r,
          'ink off the paper ' + m.key)
      }
    }
    const labels = marks.flatMap(m => m.prims.filter(p => p.k === 'type')).map(p => {
      if (p.size * scale < result.smallest) {
        result.smallest = p.size * scale
        result.label = p.text
      }
      pen.font = (p.weight || 600) + ' 500px ' + (p.face || 'FaceSans') + ', FaceAcc'
      const cap = pen.measureText('E'), ink = pen.measureText(p.text), k = p.size * scale / 500
      const middle = /^[A-G0-9]$/.test(p.text) ? ink : cap
      const base = (middle.actualBoundingBoxAscent - middle.actualBoundingBoxDescent) / 2
      const { x, y } = place(p.p), r = (ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight) * k / 2
      return { name: p.text, x, y, l: x - r, r: x + r,
        t: y + (base - ink.actualBoundingBoxAscent) * k, b: y + (base + ink.actualBoundingBoxDescent) * k }
    })
    const hits = [...pic.querySelectorAll('rect.hit')].map(el => {
      const { x, y, width, height } = el.getBoundingClientRect()
      const centre = { x: x + width / 2, y: y + height / 2 }
      const { term, more } = el.dataset
      return { name: term || more, term, more, ...centre, l: x, t: y, r: x + width, b: y + height,
        aria: el.getAttribute('aria-label'), on: document.elementFromPoint(centre.x, centre.y) === el }
    })
    const loose = sheet.scene.loose
    require(loose.length === 1 && loose[0].solid, 'expected one piece of clay')
    return { labels, hits, clay: { ...place(loose[0].p), radius: 4.05 * scale }, x, y, w, h }
  }

  function inspect(id, { labels, hits, clay, x, y, w, h }) {
    const contains = (a, p) => a.l <= p.x && a.r >= p.x && a.t <= p.y && a.b >= p.y
    for (const boxes of [labels, hits]) {
      for (const [i, a] of boxes.entries()) {
        require(a.l >= x && a.r <= x + w && a.t >= y && a.b <= y + h && a.r > a.l && a.b > a.t,
          'clipped or empty ' + a.name)
        for (const b of boxes.slice(0, i)) {
          require(a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t, 'overlap ' + a.name + ' / ' + b.name)
        }
      }
    }
    for (const a of labels) {
      const dx = Math.max(0, a.l - clay.x, clay.x - a.r), dy = Math.max(0, a.t - clay.y, clay.y - a.b)
      require(Math.hypot(dx, dy) > clay.radius, 'under clay ' + a.name)
    }
    const centre = hits.find(a => a.term === id)
    require(centre && contains(centre, clay), 'no target at centre')
    require(new Set(hits.map(a => a.term || 'more-' + a.more)).size === hits.length, 'duplicate target')
    for (const a of hits) {
      require(a.on, 'can’t press ' + a.name)
      require(a.aria, 'no accessible name for ' + a.name)
      const text = labels.filter(b => contains(a, b)).sort((u, v) => u.y - v.y).map(b => b.name).join(' ')
      if (a.more) {
        require(fields.includes(a.more) && text.length, 'unmarked page turn ' + a.more)
        continue
      }
      require(t[a.term] && a.aria.includes(t[a.term].n), 'wrong spoken name for ' + a.name)
      const name = t[a.term].n.split(' (')[0]
      require(text.includes(name), 'wrong print for ' + a.term + ' (' + text + ')')
      if (a === centre) continue
      const group = fields.find(f => graph[id][f].includes(a.term))
      require(group, 'unrelated target ' + a.term)
      const heading = { before: 'Built on', after: 'Opens', beside: 'Beside it' }[group]
      const location = a.y > centre.b ? 'beside' : a.x < clay.x ? 'before' : 'after'
      require(group === location && a.aria.startsWith(heading) && labels.some(b => b.name === heading),
        'wrong direction ' + a.term)
    }
  }

  function reachable(id, seen) {
    for (const field of fields) for (const term of graph[id][field]) {
      require(seen.has(term), 'missing ' + field + ' ' + term)
    }
  }

  // Read just the first pitch from the card without the map’s score reader.
  // Walk every visible fret and string in order, including the short fifth.
  function neck(id) {
    const { inst } = stage.state, rig = stage.model.instrument(stage.state)
    const own = t[id].H?.[inst.replace(/\d+$/, '')], source = own || t[id].h || ''
    const note = source.match(/\b([A-G])([#b]?)(\d+)\b/)
    const midi = note && 12 * (+note[3] + 1) + [0, 2, 4, 5, 7, 9, 11]['CDEFGAB'.indexOf(note[1])] +
      ({ '#': 1, b: -1, '': 0 })[note[2]] - (inst === 'bass' && !own ? 12 : 0)
    const wanted = [], shown = stage.board.cur.scene.notes
    for (let f = stage.M.from; f <= stage.M.to; f++) {
      for (let s = 0; s < rig.n; s++) {
        if (f >= rig.starts[s] && f >= rig.capo && f + rig.midi[s] === midi) wanted.push(s + '/' + f)
      }
    }
    const got = shown.map(n => n.s + '/' + n.f)
    require(shown.every(n => !n.solid && n.midi === midi) && wanted.sort().join() === got.sort().join(),
      'first pitch ' + midi + ' expected ' + wanted + ' saw ' + got)
    if (note) {
      const name = note[1] + note[2].replace('#', '♯').replace('b', '♭')
      require(shown.every(n => n.label === name), 'wrong spelling on neck')
      require(stage.board.cur.scene.loose[0].label === name + (Math.floor(midi / 12) - 1), 'wrong spelling on clay')
    }
    result.notes += shown.length
  }

  // Try faults on copies of a real picture. Check the reason for each failure.
  function plant(id, view) {
    const fault = (mutate, why) => {
      const bad = structuredClone(view)
      mutate(bad)
      try { inspect(id, bad) } catch (e) {
        require(e.message.startsWith(why), 'unexpected fault ' + e.message)
        result.faults++
        return
      }
      throw Error('missed ' + why)
    }
    fault(v => v.labels.push(v.labels[0]), 'overlap')
    fault(v => { v.labels[0].l = v.x - 1 }, 'clipped')
    fault(v => { v.clay.x = v.labels[0].x; v.clay.y = v.labels[0].y }, 'under clay')
    fault(v => { v.hits[0].on = false }, 'can’t press')
    fault(v => { v.hits.find(a => a.term).aria = 'Another note' }, 'wrong spoken name')
  }

  const stamp = () => {
    const { view, ppm, scene } = stage.board.cur, g = stage.M.idea
    return JSON.stringify([view, ppm, g.pic, g.neck, g.words, scene.loose[0].p])
  }
  const rig = () => [stage.state.inst, stage.state.hand].join(' ')
  const frames = new Map()
  function show(id) {
    stage.showIdea('map', { term: id })
    require(stage.ex?.id === 'map' && stage.M.idea, 'map did not open')
  }
  function check(id) {
    const wanted = rig()
    show(id)
    const paper = stamp(), seen = new Set()
    neck(id)
    if (!frames.has(wanted)) frames.set(wanted, paper)
    require(paper === frames.get(wanted), 'the paper moved on the same instrument')
    function leaf() {
      require(stage.ex.term === id && stage.ex.id === 'map', 'wrong term')
      require(rig() === wanted, 'instrument or hand changed')
      require(stamp() === paper, 'page turn shifted paper')
      require(column.scrollWidth <= column.clientWidth + 1, 'column too wide')
      require(!/undefined|NaN|\bnull\b/.test(column.textContent), 'broken wording')
      require(!pic.querySelector('text'), 'printed a word outside the paper')
      const view = read()
      inspect(id, view)
      if (!result.faults) plant(id, view)
      view.hits.filter(a => a.term && a.term !== id).forEach(a => seen.add(a.term))
      result.views++
    }
    leaf()
    for (const field of fields) {
      const unseen = () => graph[id][field].filter(k => !seen.has(k))
      while (unseen().length) {
        const next = pic.querySelector('[data-more="' + field + '"]')
        if (!next) break
        const n = unseen().length
        next.dispatchEvent(new MouseEvent('click', { bubbles: true }))
        result.more++
        leaf()
        require(unseen().length < n, 'page turn lost ' + field + ' ' + unseen().join(', '))
      }
    }
    reachable(id, seen)
    if (id === 'pitch' && result.terms < all.length) {
      const missing = graph.pitch.after[0], fewer = new Set(seen)
      fewer.delete(missing)
      let caught = false
      try { reachable(id, fewer) } catch (e) { caught = e.message === 'missing after ' + missing }
      require(caught, 'missed an absent branch')
      result.faults++
    }
    result.neighbours += seen.size
  }

  // All words by day and night at each size. Then stress the two longest
  // labels, the fullest groups and an entry point on every neck, both ways.
  const longest = [...all].sort((a, b) => t[b].n.length - t[a].n.length).slice(0, 2)
  const fullest = fields.map(f => [...all].sort((a, b) => graph[b][f].length - graph[a][f].length)[0])
  const sample = [...new Set(['pitch', 'perfect-fifth', 'power-chord', 'open-string', ...longest, ...fullest])]
  const test = id => {
    try { check(id) } catch (e) {
      if (result.errors.length < 10) result.errors.push([rig(), id, e.message])
    }
  }
  for (const id of all) { test(id); result.terms++ }
  for (const inst of ['guitar', 'guitar7', 'guitar8', 'bass', 'ukulele', 'banjo']) {
    for (const hand of ['right', 'left']) {
      stage.closeIdea()
      stage.change({ inst, hand })
      require(rig() === inst + ' ' + hand, 'missing ' + inst + ' ' + hand)
      for (const id of sample) test(id)
      result.rigs++
    }
  }
  // Leave a full group for a real pointer, on the left-handed banjo.
  show(fullest[1])
  const neighbours = () => [...pic.querySelectorAll('[data-term]')].map(el => el.dataset.term)
  window.readMap = () => ({ paper: stamp(), term: stage.ex.term, neighbours: neighbours() })
  result.smallest = +result.smallest.toFixed(2)
  return result
}

async function run(browser, width, height, day) {
  const page = await browser.newPage({ viewport: { width, height } })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
  try {
    await page.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&mute' + (day ? '&day' : ''))
    await page.waitForFunction(() => window.stage?.words?.t && stage.library && stage.catalogue)
    const r = await page.evaluate(inBrowser, day)
    console.log(width, height, day ? 'day' : 'night', r)
    assert.deepEqual(r.errors, [])
    assert.equal(r.faults, 6)
    const read = () => page.evaluate(() => window.readMap())
    const start = await read()
    await page.locator('#pic [data-more="after"]').click()
    const next = await read()
    assert.equal(next.term, start.term)
    assert.equal(next.paper, start.paper)
    const added = next.neighbours.find(k => !start.neighbours.includes(k))
    assert.ok(added, 'More opens no new term')
    await page.locator('#pic [data-term="' + added + '"]').click()
    const walked = await read()
    assert.equal(walked.term, added)
    assert.equal(walked.paper, start.paper)
    assert.deepEqual(errors, [])
    console.log('  Left-handed banjo, More,', start.term, '→', added, 'on the same paper.')
  } finally { await page.close() }
}

;(async () => {
  const browser = await chromium.launch({ args: ['--mute-audio'] })
  try {
    for (const [w, h] of [[1720, 900], [3440, 1440]]) {
      for (const day of [true, false]) await run(browser, w, h, day)
    }
  } finally { await browser.close() }
})().catch(error => { console.error(error); process.exitCode = 1 })
