import { sizes } from '../signs.js'

// Screen space fixes the margins. Every mark, including type and the widths
// of the two strokes, goes to the same press as the strings.
export function sheet(g, P, terms, topics, term, row, pages, from, canHear) {
  const { pic, k } = g, { w, h } = pic, ink = [], hits = []
  const X = u => pic.x + u * w, Y = v => pic.y + v * h
  const p = (x, y) => [g.back(x), g.up(y)]
  const centre = [X(.5), Y(.346)], radius = 4.05 * k
  const unit = Math.min(w / 55, h / 17), grow = sizes(k).k
  const name = id => terms[id].n.split(' (')[0]
  function print(id, text, x, y, size, width, { tone = 'ink', serif = false, weight = 560, a = 1 } = {}) {
    const span = P.wide(text, weight + ' 100px ' + (serif ? 'FaceNews' : 'FaceSans') + ', FaceAcc') / 100
    const px = Math.min(size * unit, width / span)
    ink.push({ t: 'text', id, text, p: p(x, y), size: px / (k * grow), face: serif ? 'serif' : undefined, weight, tone, a })
  }
  function hit(x, y, width, height, aria, action) {
    hits.push({ x: x - width / 2, y: y - height / 2, width, height, aria, ...action })
  }
  function group(field, limit) {
    // The word just left stays in sight. Its name can walk back out
    // along the same branch, even at a junction with many leaves.
    const all = row[field], ordered = all.includes(from) ? [from, ...all.filter(t => t !== from)] : all
    const n = Math.max(1, Math.ceil(all.length / limit)), start = (pages[field] || 0) % n * limit
    return { list: ordered.slice(start, start + limit), n, next: (start / limit + 1) % n }
  }
  function more(field, title, group, x, y, width, height) {
    if (group.n <= 1) return
    const text = 'More  ·  ' + (1 + (pages[field] || 0)) + ' of ' + group.n
    print(field + '-more', text, x, y, .78, width, { a: .87 })
    hit(x, y, width, height, 'More under ' + title, { more: field, next: group.next })
  }
  const [mx, my] = centre
  print('subject-' + terms[term].c, topics[terms[term].c], mx, Y(.108), .8, .31 * w, { a: .8 })
  print('term-' + term, name(term), mx, Y(.56), 1.92, .4 * w, { serif: true, weight: 530 })
  hit(mx, Y(.411), .407 * w, .416 * h, (canHear ? 'Hear ' : 'Word, ') + terms[term].n, { term })

  for (const [field, title, dir, tone] of [['before', 'Built on', -1, 'first'], ['after', 'Opens', 1, 'second']]) {
    const x = X(.5 + dir * .35), group_ = group(field, 3), list = group_.list
    print(field, title, x, Y(.108), .88, .25 * w, { tone, weight: 680 })
    if (!list.length) print(field + '-empty', dir < 0 ? 'A starting point' : 'No further branches', x, my, .91, .255 * w, { a: .74, serif: true })
    list.forEach((id, i) => {
      const y = my + (i - (list.length - 1) / 2) * .133 * h
      const end = X(.5 + dir * .205)
      ink.push({ t: 'line', id: 'branch-' + id, tone, smooth: true, w: 'line', a: .78,
        at: [p(mx + dir * radius * 1.35, my), p(X(.5 + dir * .121), my), p(X(.5 + dir * .114), y), p(end, y)] })
      ink.push({ t: 'dot', id: 'point-' + id, p: p(end, y), tone, r: .64 })
      print('term-' + id, name(id), x, y, 1.13, .251 * w, { serif: true, weight: from === id ? 640 : 500 })
      hit(x, y, .286 * w, .121 * h, title + ', ' + terms[id].n, { term: id })
    })
    more(field, title, group_, x, Y(.603), w * .22, h * .108)
  }
  const side = group('beside', row.beside.length === 4 ? 4 : 3)
  if (side.list.length) {
    print('beside', 'Beside it', mx, Y(.741), .84, w * .23)
    for (const dir of [-1, 1]) ink.push({ t: 'line', id: 'rule-' + dir, a: .42, w: 'hair',
      at: [p(X(.5 + dir * .085), Y(.741)), p(X(.5 + dir * .455), Y(.741))] })
    const count = side.list.length + Number(side.n > 1)
    const dx = Math.min(.92 / count, .31)
    const at = i => X(.5 + (i - (count - 1) / 2) * dx)
    side.list.forEach((id, i) => {
      print('term-' + id, name(id), at(i), Y(.876), 1.02, dx * w * .9, { serif: true, weight: from === id ? 640 : 500 })
      hit(at(i), Y(.876), dx * w * .98, h * .14, 'Beside it, ' + terms[id].n, { term: id })
    })
    more('beside', 'Beside it', side, at(side.list.length), Y(.876), dx * w * .94, h * .14)
  } else print('none', 'All the neighbours are on the branches.', mx, Y(.85), .82, w * .81, { a: .78 })
  return { centre: p(mx, my), hits, ink }
}

// The SVG is a set of transparent targets only. Keyboard and pointer take
// the same path. A tab stop retains its place when the paper is typeset again.
export function targets(svg, hits, go, hint) {
  const focused = svg.contains(document.activeElement) && document.activeElement.dataset.i
  const rects = hits.map(item => {
    const r = document.createElementNS(svg.namespaceURI, 'rect')
    const { x, y, width, height, aria, term, more } = item
    for (const [key, value] of Object.entries({ x, y, width, height, class: 'hit', tabindex: 0,
      role: 'button', 'aria-label': aria, 'data-i': term || more, [term ? 'data-term' : 'data-more']: term || more })) r.setAttribute(key, value)
    r.style.cursor = 'pointer'
    r.onclick = () => go(item)
    r.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        e.stopPropagation()
        if (!e.repeat) go(item)
      }
    }
    r.onmouseenter = r.onfocus = () => hint(term)
    r.onmouseleave = r.onblur = () => hint(null)
    return r
  })
  svg.onpointerdown = svg.onpointermove = svg.onpointerup = svg.onpointercancel = svg.onkeydown = null
  svg.style.cursor = ''
  svg.replaceChildren(...rects)
  if (focused) (rects.find(r => r.dataset.i === focused) || rects[0]).focus({ preventScroll: true })
}
