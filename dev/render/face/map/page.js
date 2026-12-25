// The paper never turns. The term just pressed moves into the light.
// The word just left takes its place on the opposite branch.
import * as model from '../model.js'
import { keyOf } from '../kit.js'
import { mapOf } from './order.js'
import { score, player } from './score.js'
import { sheet, targets } from './sheet.js'

export const entry = {
  id: 'map', name: 'Theory map', subject: 'Theory', terms: [],
  ask: 'What does this stand on, and where can it take me?',
  words: 'theory map library words prerequisites beginner pitch metal prog perfect fifth rhythm beat'
}
export const thumbnail = '<svg class="thumb" viewBox="0 0 168 60" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.4"><path d="M22 13C54 13 46 25 80 25M22 37C54 37 46 25 80 25M88 25C122 25 114 8 146 8M88 25H146M88 25C122 25 114 42 146 42M50 54H118"/></g><g fill="currentColor"><circle cx="22" cy="13" r="3"/><circle cx="22" cy="37" r="3"/><circle cx="146" cy="8" r="3"/><circle cx="146" cy="25" r="3"/><circle cx="146" cy="42" r="3"/></g><circle cx="84" cy="25" r="7" fill="#c39545"/></svg>'

const openings = [
  ['pitch', 'First notes'], ['perfect-fifth', 'Metal and prog'], ['beat', 'Rhythm']
]
const introductions = {
  pitch: 'Pluck one string. Press just behind a fret and pluck again. The shorter part of the string vibrates faster, so the pitch goes up. How little can you move it?',
  semitone: 'Move up just one fret. That distance is a half step. Try E to F, then B to C. There’s no fret to spare in either gap.',
  'note-name': 'Play from A to the next A on one string. Most letters take two frets. Where do you have room for only one?',
  interval: 'Play C and E, first apart and then together. The distance between the pitches is an interval. Count the letters, C, D, E. Count the frets on one string, four. Which count gives the interval its name?',
  fifth: 'Count the letters from C to G, including both ends. That makes five. Change G to G♭. Does the number of letters change?',
  'perfect-fifth': 'Count C, D, E, F, G. Five letters, but seven frets on one string. Keep the C and lower G a fret. Which count changes?',
  'power-chord': 'Play E and B together. Add G, then try G♯ in its place. That third decides between minor and major. Leave it out and the power chord fits either.',
  beat: 'Tap once with each click. Keep tapping after the fourth. The steady pulse you keep is the beat.',
  'four-four': 'Count four beats and begin again. The lower 4 says a quarter note takes one beat.',
  'odd-metre': 'Count seven eighth notes in groups of two, two and three. Put the three first instead. The bar lasts just as long. Where does the next accent fall?',
  'half-time': 'Keep counting four. Move the snare from 2 and 4 to beat 3. The backbeat comes round half as often, and the tempo stays put.',
  'secondary-dominant': 'In C, play D7 and then G. Follow F♯ up to G. For a moment D7 does for G what G7 does for C.',
  'tonal-gravity': 'Play the C major scale and stop on B. Sing the note you want next. Now stop on G. Does the same note follow?',
  'deceptive-cadence': 'Play G to C, then G to Am. C and E arrive both times. What happens to the bass?',
  'chord-melody': 'Pick out a tune on the highest string. Keep it there and add a bass note and one or two notes of the chord underneath.',
  'b-string-shift': 'On a guitar in standard tuning, look for the next open string on the one beside it. G up to B takes four frets. Each of the other pairs takes five.',
  bridge: 'Listen for the section that takes a different turn before the last chorus. A change of chords or a new melody can mark the bridge.',
  groove: 'Play a pattern twice. Keep the notes and the tempo. Change the weight of the strokes and where they sit against the beat. Those small choices are part of the groove.',
  'harmonic-rhythm': 'Play two chords, a bar each. Now fit both in one bar at the same tempo. The chords change twice as often. That’s harmonic rhythm.',
  'polymetre': 'Keep one tap going. Count groups of three against groups of four. The bars have different lengths. How many taps bring both first beats together again?',
  polyrhythm: 'Start both hands together. Fit three equal taps in one hand into the time of two in the other. Both hands reach the next first beat together.'
}

const fold = text => text.toLowerCase().replace(/♭/g, 'b').replace(/♯/g, '#').replace(/[- ]+/g, ' ').trim()
function indexOf(words) {
  const graph = mapOf(words.t), topics = Object.fromEntries(words.topics)
  const names = Object.entries(words.t).map(([id, t]) => [fold(t.n), id])
  const search = [...names, ...words.a.filter(a => graph[a[1]]).map(([s, id]) => [fold(s), id])]
  return { graph, topics, find(text) {
    const q = fold(text)
    if (!q) return []
    const matches = search.filter(([s]) => s.includes(q))
    const rank = s => s === q ? 0 : s.startsWith(q) ? 1 : 2
    return [...new Set(matches.sort(([a], [b]) => rank(a) - rank(b)).map(([, id]) => id))].slice(0, 6)
  } }
}

// The neck prints a reference pitch in ink, never a chord grip made
// from a recording. Only exact matches for the opening pitch are shown.
function places(inst, midi, label) {
  if (midi == null) return []
  return inst.midi.flatMap((open, s) => {
    const f = midi - open
    return f >= Math.max(inst.starts?.[s] || 0, inst.capo || 0) && f <= inst.frets
      ? [{ s, f, midi, role: 'tone', label, name: label, solid: false, dim: false }] : []
  })
}

export function theoryMap(P, K, about) {
  const { el } = P
  let index, source, returnTo
  return function open(options) {
    // stage already has both books. Wait for its fetch on a cold open.
    // The public stage object also supplies the shelf’s picture opener.
    const stage = globalThis.stage, audio = player(P)
    const saved = options.seen && !options.term && returnTo ? returnTo : options
    let term = saved.term || 'pitch', pages = saved.pages || {}, past = saved.past || []
    let events = [], pitch, spelled, picture, preview, query = '', timer, failed = false
    const from = () => past.at(-1)?.term
    const snap = () => ({ term, pages, past })
    const card = () => source?.t[term]
    const row = () => index?.graph[term]
    const family = () => P.instrument().family === 'bass' ? 'bass' : P.state().inst.replace(/\d+$/, '')
    const say = id => row()?.reasons[id] || index?.graph[id]?.reasons[term]
    function load() {
      if (!stage.words || !stage.library) return false
      if (source !== stage.words) { source = stage.words; index = indexOf(source) }
      if (!Object.hasOwn(source.t, term)) term = 'pitch'
      return true
    }
    function wait() {
      clearInterval(timer)
      const start = Date.now()
      timer = setInterval(() => {
        if (load() || Date.now() - start > 8000) {
          clearInterval(timer)
          failed = !source
          if (stage.ex === me) P.redraw()
        }
      }, 100)
    }
    const refresh = () => {
      picture = null
      preview = null
      me.o = snap()
      P.redraw()
    }
    function walk(id) {
      if (term === id) return events.length ? me.play() : word().click()
      audio.stop()
      past = [...past, { term, pages }].slice(-100)
      term = id
      pages = {}
      query = ''
      refresh()
      document.getElementById('idea').scrollTop = 0
      if (events.length) audio.play(events)
    }
    function back() {
      if (!past.length) return
      audio.stop()
      ;({ term, pages } = past.at(-1))
      past = past.slice(0, -1)
      query = ''
      refresh()
    }
    function hint(id) {
      const tip = document.getElementById('map-note')
      preview = id
      if (tip) tip.textContent = message()
      P.board().hover(id === term ? keyOf(15, 0) : -1)
    }
    function message() {
      if (preview && preview !== term) return say(preview) || 'A related idea. Follow it to see what the two have in common.'
      if (from() && say(from())) return say(from())
      if (term === 'pitch') return 'Press Semitone to hear the distance from E to F. Press Octave to hear how far you can go and come back to the same letter.'
      if (term === 'perfect-fifth') return 'Follow the fifth to Power chord. Then come back and take it round the Circle of fifths.'
      if (term === 'beat') return 'Follow Bar to count the beats in groups. Try Subdivision to put more notes inside one beat.'
      return 'Press a name to bring it here. Point to a branch to see what joins the two.'
    }
    function layout(g) {
      if (picture?.g !== g) picture = { g, ...sheet(g, P, source.t, index.topics, term, row(), pages, from(), !!events.length) }
      return picture
    }
    function word() {
      const button = K.words([term], true)[0]
      button.textContent = 'Word'
      button.title = card().n
      return button
    }
    function links() {
      const w = card(), read = w.G?.[family()]?.read || w.g?.read
      const lesson = stage.library.readings.find(r => r.id === read)
      const see = about(term).map((x, i) => el('button.link', {
        'data-k': 'map-picture-' + i, title: x.ask, on: () => {
          const o = snap()
          stage.showIdea(x.id, { tonic: P.state().tonic, ...(x.id === 'ruler' ? { scale: term === 'mode' ? P.state().scale : term } : x.o) })
          stage.ui.after = { id: 'idea', idea: 'map', o }
        }
      }, 'Picture · ' + x.name))
      return el('div.more_', {}, word(), see, lesson && el('button.link', {
        'data-k': 'map-lesson', on: () => { returnTo = snap(); P.guide(read) }
      }, 'Lesson · ' + lesson.title))
    }
    function find() {
      const box = el('input.find', { type: 'search', placeholder: 'Find a word', 'aria-label': 'Find a word on the map', 'data-k': 'map-find', value: query, autocomplete: 'off' })
      const results = el('div.more_', { 'aria-live': 'polite' })
      const update = () => {
        query = box.value
        const ids = index.find(query)
        results.style.display = query.trim() ? 'flex' : 'none'
        results.replaceChildren(...(ids.length ? ids.map(id => el('button.link', {
          'data-k': 'map-go-' + id, on: () => walk(id)
        }, source.t[id].n)) : ['No matching word.']))
      }
      box.oninput = update
      box.onkeydown = e => {
        if (e.key === 'Enter') { e.preventDefault(); results.querySelector('button')?.click() }
        if (e.key === 'Escape') { e.stopPropagation(); box.value = ''; update(); box.blur() }
      }
      update()
      return el('div', { style: 'margin-top:1em' }, box, results)
    }
    const me = {
      kind: 'idea', id: 'map', name: entry.name, total: 1, labels: null,
      get term() { return term }, get busy() { return audio.busy },
      least: () => 12, side: () => 0, tall: (k, u) => 75 * k + 5 * u,
      begin() {
        if (!load()) wait()
        return { tab: 'neck', show: 'root', box: null, labels: 'notes' }
      },
      scene(s) {
        const base = model.scene(model.clean({ ...s, tab: 'neck', show: 'root', box: null, octaves: false }))
        events = card() ? score(card(), family()) : []
        pitch = events.find(e => e.notes.length)?.notes[0]
        // The example may be in another key than the song underneath it.
        const line = card()?.H?.[family()] || card()?.h
        spelled = line?.match(/\b([A-G][#b]?)\d/)?.[1].replace('#', '♯').replace('b', '♭')
        const notes = places(model.instrument(s), pitch, spelled)
        return { ...base, title: entry.name, caption: '', notes, ink: [], plays: [], key: [], ahead: [] }
      },
      loose(g) {
        if (!card()) return []
        const label = pitch == null ? (events.length ? '▸' : '') : spelled + (Math.floor(pitch / 12) - 1)
        return [K.piece(0, layout(g).centre, 'tone', label)]
      },
      drawn(g) { return card() ? layout(g).ink : [] },
      draw(g, svg) {
        targets(svg, card() ? layout(g).hits : [], item => {
          if (item.term) walk(item.term)
          else { pages = { ...pages, [item.more]: item.next }; refresh() }
        }, hint)
      },
      spill: true,
      spot(g) {
        const notes = stage.scene.notes.filter(n => n.f <= g.to)
        if (!notes.length) return null
        const xs = notes.map(n => g.mm(n.f)), ys = notes.map(n => g.row(n.s))
        return [Math.min(...xs) - 15, Math.min(...ys) - 14, Math.max(...xs) + 15, Math.max(...ys) + 14]
      },
      play() { if (audio.busy) audio.stop(); else if (events.length) audio.play(events) },
      stop: audio.stop, echo: audio.echo, end() { clearInterval(timer); audio.stop(); P.board().hover(-1) },
      touch() { return true },
      words() {
        const head = K.head('picture', entry.name)
        if (!card()) return [head, failed ? K.key('Try again', wait) : el('p.read', {}, 'Fetching the words…')]
        const w = card()
        return [head, el('h1', { 'aria-live': 'polite' }, w.n),
          el('p.read', {}, introductions[term] || w.S?.[family()] || w.s),
          el('div.keys', {}, events.length ? K.playKeyOf(audio.busy, 'Hear it', me.play) : null, past.length ? K.key('Back', back, { title: source.t[from()].n }) : null),
          audio.error && el('p.note', { role: 'alert' }, audio.error),
          links(), el('p.told', { id: 'map-note', style: 'min-height:5.8em', 'aria-live': 'polite' }, message()),
          el('h3', {}, 'Starting points'), el('div.pick2', { style: 'margin-top:0' },
            openings.map(([id, label]) => el('button', { 'data-k': 'map-' + id, 'aria-pressed': String(id === term), title: source.t[id].n, on: () => walk(id) }, label))),
          find(), pitch == null ? null : el('p.note', {}, stage.scene.notes.some(n => n.f <= P.geo().to) ? 'The neck marks the first pitch in the example. Press a string to try it.' : 'The first pitch in this example lies outside the part of the neck in view.')]
      }
    }
    return me
  }
}
