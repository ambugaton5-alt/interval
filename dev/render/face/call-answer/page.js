import * as model from '../model.js'
import { keyOf } from '../kit.js'
import { hand, backing } from './music.js'
import { live } from './live.js'

export const title = 'Call and answer'

export function conversation({ state, form, event, back, el, open, chosen, volume, redraw }) {
  if (!document.getElementById('trade-style'))
    document.head.append(el('link', { id: 'trade-style', rel: 'stylesheet', href: new URL('./page.css', import.meta.url) }))
  const page = { ...backing(state, form, event), hand: hand(state), open, chosen, volume, redraw }
  const band = live(page)
  let was = '', raised = null
  function scene(st) {
    const id = [st.inst, st.tuning, st.capo, st.tempo].join()
    if (was !== id) { page.hand = hand(st); page.doc.bpm = st.tempo; was = id }
    const { name, title, place, target, home, changed, call } = page.hand
    const { you, reply, kept } = band.turn
    const lead = band.turn.call
    const notes = new Map(), saved = kept.map(k => you[k.you].m)
    raised = null
    function put(n) {
      const p = n.s == null ? place(n.m) : n
      if (!p) return
      const key = keyOf(p.s, p.f), solid = n === band.active
      if (solid) raised = key
      if (key === raised && !solid) return
      const label = name(n.m)
      notes.set(key, { ...p, name: label, label, solid, role: n.m % 12 === home ? 'home' : changed && n.m % 12 === target ? 'colour' : 'tone',
        ring: saved.includes(n.m) ? 'held' : null })
    }
    if (!lead.length && !you.length && band.first === 'band') call().forEach(put)
    lead.forEach(put)
    you.forEach(put)
    reply.forEach(put)
    const base = model.scene(model.clean({ ...st, tab: 'neck', show: 'schord', box: null, symbol: null, from: null, to: null }))
    return { ...base, title, caption: band.status, notes: [...notes.values()], plays: [], ahead: [], ink: [], key: [] }
  }
  function controls() {
    const action = (id, text, first) => el('button', { 'data-k': id, on: () => band.start(first) }, text)
    return el('div.trade-actions', {},
      action('band-first', band.playing ? 'Another call' : 'Band first', 'band'),
      action('you-first', 'You first', 'you'),
      el('span.q', {}, band.listening ? 'Listening for your guitar' : 'Play in the gap, or press Listen to be heard.'))
  }
  function strip() {
    const { call, you, reply, kept } = band.turn
    const row = (side, label, line) => el('div.trade-line', { 'data-part': side },
      el('span.q', {}, label), el('div.trade-notes', {}, line.map((n, j) => {
        const last = line[j - 1]
        const gap = !last ? 0 : n.t != null ? n.t - last.t : (n.f - last.f) / 48000
        const space = Number.isFinite(gap) ? Math.min(3, Math.max(.2, gap * 3)) : .2
        const same = kept.some(p => p[side] === j)
        const together = last && n.ch && Math.abs(gap) < .035
        return el('span', { class: [same && 'same-note', together && 'together'].filter(Boolean).join(' '),
          style: 'margin-left:' + (j ? space : 0) + 'em' }, page.hand.name(n.m))
      })), side === 'reply' && kept.length ?
        el('span.q.trade-key', {}, 'A ring marks a note you share.') : null)
    return el('div.trades', {},
      call.length || band.first === 'band' ? row('call', 'Call', call) : null,
      row('you', 'You', you), row('reply', 'Reply', reply))
  }
  return Object.assign(band, { id: 'call-answer', kind: 'drill', name: title, back, scene, controls, strip,
    backing: form ? null : page.hand.title,
    step() {}, handLevels(into) {
      into.fill(0)
      if (raised == null) return 0
      into[raised] = .78
      return 1
    } })
}
