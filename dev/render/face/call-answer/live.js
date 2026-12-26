import * as sound from '../sound.js'
import { keyOf } from '../kit.js'
import { livePartner } from '../ensemble.js'
import { TROUBLE } from '../listen.js'
import { input } from './input.js'
import { explain, midi } from './reasons.js'

// The client lives across visits. A previous Stop must finish before
// the next load. A pending permission prompt must never block playback.
let chain = Promise.resolve()
function queue(work, fail) {
  chain = chain.then(work).catch(fail)
  return chain
}
const SR = 48000
const empty = () => ({ call: [], you: [], reply: [], kept: [], text: '' })

export function live(page) {
  const { chart, doc, redraw, open, chosen, volume } = page
  let client, playing = false, first = 'band', ready = false, generation = 0, events
  let mic, wants = false, request = 0, problem = '', raf
  let turn = empty(), active = null, pending = [], log, tag, planned = [], voices = []
  let due = false, again = false, switching = false, attacks = new Map()
  function refresh(full = false) { redraw(full) }
  function mark(note) { active = note; refresh() }
  function cancelCall() {
    due = false
    planned = []
    for (const v of voices) sound.stop(v)
    voices = []
    if (active && turn.call.includes(active)) active = null
  }
  function hear(facts) {
    if (!playing || !wants) return
    for (const e of facts) {
      if (e.k === 'attack') attacks.set(e.id, e.f)
      if (e.k === 'release' || e.k === 'never') {
        attacks.delete(e.id)
        if (active?.id === e.id) mark(null)
      }
      if (e.k !== 'pitch' || e.c < .6) continue
      cancelCall()
      if (turn.reply.length || log) {
        turn = { ...empty(), call: turn.reply.length ? turn.reply : turn.call }
        log = null
        tag = null
        pending = []
      }
      let n = turn.you.find(x => x.id === e.id)
      if (!n) {
        n = { id: e.id, f: attacks.get(e.id) ?? e.f }
        turn.you = [...turn.you.slice(-15), n]
      }
      n.m = e.m
      mark(n)
    }
  }
  function reason(entry) {
    if (entry.k !== 'reply' || !playing || !wants || switching) return
    log = entry
    // The engine can discard a false start, correct a slide, or elect to
    // leave a gap. Show exactly the phrase it accepted when deciding.
    const you = entry.heard.map((h, j) => ({ m: midi(h.n), f: turn.you[j]?.f ?? j * 16000 }))
    turn = { ...empty(), call: turn.call, you }
    refresh()
  }
  function tell(m) {
    if (!playing) return
    if (m.k === 'withdraw' && tag === m.tag) {
      pending = []
      if (turn.reply.includes(active)) mark(null)
    }
    if (m.k === 'reply' && wants && !switching) {
      if (m.tag !== tag) { tag = m.tag; pending = [] }
      pending.push(...m.notes)
    }
    if (m.k === 'error') fail(Error(m.error))
  }
  function schedule() {
    const seg = client.segs?.at(-1)
    if (!seg || client.off == null) return
    const beat = 60 / seg.bpm
    const zero = (seg.zero + client.off) / SR + seg.lead + seg.start / 1680 * beat
    const now = client.ctx.currentTime
    const start = zero + Math.max(0, Math.ceil((now + .12 - zero) / beat)) * beat
    const notes = page.hand.call(turn.you, again)
    again = !again
    turn = empty()
    log = null
    tag = null
    pending = []
    due = false
    planned = notes.map(n => ({ ...n, t: start + n.at }))
    const batch = planned
    voices = []
    for (const n of batch) {
      sound.play(keyOf(n.s, n.f), n.s, n.f, n.m, n.t, n.v, n.length).then(v => {
        if (batch === planned) voices.push(v)
        else sound.stop(v)
      }, err => { if (batch === planned) fail(err) })
    }
    refresh()
  }
  function tick() {
    if (!playing || !ready) return
    raf = requestAnimationFrame(tick)
    const t = sound.heard(), frame = t * SR - client.off
    if (due && !switching) schedule()
    while (planned.length && planned[0].t <= t) {
      const n = planned.shift()
      turn.call.push(n)
      mark(n)
    }
    if (active?.t && t >= active.t + active.length) mark(null)
    while (pending.length && pending[0].f <= frame) {
      const n = pending.shift()
      turn.reply.push(n)
      Object.assign(turn, explain(log, turn.reply))
      // A harmony under the final note is part of the sound. Keep
      // the melody on top when there is a double stop.
      if (!log?.said || turn.reply.length <= log.said.split(' ').length) mark(n)
      else refresh()
    }
    if (active?.ch && frame > active.f + active.d) mark(null)
  }
  function disconnect(message = '') {
    request++
    wants = false
    problem = message
    mic?.close()
    mic = null
    attacks.clear()
    pending = []
    active = null
    if (client) queue(async () => {
      if (client.stream) await client.listen(false)
    }, () => { problem = TROUBLE.gone })
    refresh(true)
  }
  async function listen() {
    if (wants) return disconnect()
    if (globalThis.STAGE_HOSTED) return disconnect('The microphone is available on your PC.')
    if (!playing) play('you')
    const mine = ++request
    wants = true
    problem = ''
    refresh(true)
    try {
      const capture = await input(client.ctx, chosen())
      if (mine !== request) return capture.close()
      mic = capture
      mic.track.addEventListener('ended', () => {
        if (mine === request) disconnect(TROUBLE.gone)
      }, { once: true })
      queue(async () => {
        if (mine !== request) return
        // Some interfaces insist on stereo. Downmix at the worklet's
        // input so an automatic choice hears either socket on one stream.
        client.node.channelCount = 1
        client.node.channelCountMode = 'explicit'
        await client.listen(true, { stream: capture.stream })
        if (mine === request) refresh(true)
      }, () => { if (mine === request) disconnect(TROUBLE.NotReadableError) })
    } catch (e) {
      if (mine === request) disconnect(TROUBLE[e.name] || TROUBLE.NotFoundError)
    }
  }
  function fail(error) {
    console.warn('Call and answer', error.message)
    stop()
    problem = 'The band couldn’t come in. Press Play to try again.'
    refresh(true)
  }
  function stop() {
    generation++
    switching = playing = ready = false
    events?.abort()
    cancelAnimationFrame(raf)
    cancelCall()
    active = null
    pending = []
    disconnect()
    if (client) queue(async () => { if (client.playing) await client.stop() }, () => {})
  }
  function play(who = first) {
    if (playing) stop()
    open()
    client = livePartner()
    first = who
    const mine = ++generation
    playing = true
    due = first === 'band'
    again = false
    turn = empty()
    log = tag = null
    problem = ''
    events = new AbortController()
    const { signal } = events
    const away = () => { if (wants) disconnect(TROUBLE.hidden) }
    document.addEventListener('visibilitychange', () => { if (document.hidden) away() }, { signal })
    window.addEventListener('pagehide', stop, { signal })
    refresh(true)
    queue(async () => {
      if (mine !== generation) return
      await client.start()
      if (mine !== generation) return
      const tempo = doc.bpm
      await Promise.all([client.load(doc), sound.ready(page.hand.reach)])
      if (mine !== generation) return
      await client.mode('short', true, 'lead')
      client.out.gain.value = volume()
      for (const [type, fn] of Object.entries({ heard: hear, log: reason, tell }))
        client.addEventListener(type, e => fn(e.detail), { signal })
      await client.play({ chart, range: null, countIn: false })
      if (mine !== generation) return
      ready = true
      if (tempo !== doc.bpm) await client.edit('setTempo', doc.bpm)
      if (mine !== generation) return
      refresh(true)
      tick()
    }, e => { if (mine === generation) fail(e) })
  }
  return {
    get client() { return client }, get playing() { return playing },
    get turn() { return turn }, get active() { return active },
    get listening() { return wants }, get first() { return first },
    get status() {
      if (problem) return problem
      if (playing && !ready) return 'The band is coming in.'
      if (wants && !client.listening) return 'Waiting for the microphone.'
      if (turn.reply.length) return turn.text
      if (turn.you.length) return ''
      if (playing && first === 'you') return wants ? 'Come in when you like.' : 'Press Listen to let the band hear you.'
      return page.hand.hint
    },
    play, stop, listen,
    start(who) {
      if (!playing) return play(who)
      first = who
      cancelCall()
      // Drop unsounded notes from the old turn. Withdrawing the plan
      // leaves the band, the tempo and its longer memory in place.
      active = log = tag = null
      pending = []
      due = first === 'band'
      if (!due) turn = empty()
      if (ready && wants) {
        switching = true
        const mine = generation
        queue(async () => {
          if (mine !== generation) return
          await client.mode('off')
          if (mine !== generation) return
          await client.mode('short', true, 'lead')
          if (mine === generation) switching = false
        }, e => { if (mine === generation) fail(e) })
      }
      refresh(true)
    },
    setVolume() {
      if (playing && client.out) client.out.gain.setTargetAtTime(volume(), client.ctx.currentTime, .02)
    },
    keep(tempo) {
      const mine = generation
      doc.bpm = tempo
      if (ready) client.edit('setTempo', tempo).catch(e => { if (mine === generation) fail(e) })
    }
  }
}
