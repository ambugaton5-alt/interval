// A word chooses a study on an existing instrument. Leave the ordinary
// entrances (including saved songs and Practice) in the instrument's hands.
import * as R from '../circle/ring.js'
import { chordName } from '../homes/index.js'

const major = tonic => ({ home: R.placeOf(tonic), slot: 1 })
const names = notes => notes.map(n => n.name).join(' · ')

// Play a short figure one note at a time. Find a register for the whole
// comparison, preferring a single string. Short strings start at their peg.
export function fingering(it, pc, offsets) {
  const frets = []
  it.midi.forEach((open, s) => {
    for (let f = Math.max(it.starts[s], it.capo); f <= it.frets; f++)
      frets.push({ s, f, midi: open + f })
  })
  const starts = frets.filter(p => R.mod(p.midi) === pc)
  const cost = p => Math.abs(p.midi - 58) + p.f * .35
  for (const same of [true, false]) {
    for (const a of starts.sort((a, b) => cost(a) - cost(b))) {
      const notes = offsets.map(d => frets.find(p => p.s === a.s && p.midi === a.midi + d)
        ?? (!same && frets.find(p => p.midi === a.midi + d)))
      if (notes.every(Boolean)) return notes
    }
  }
  return null
}

export function example(key, diatonic, seen) {
  const scale = R.ladder(key)
  if (diatonic) {
    const [root, third, fifth] = [scale[1], scale[3], scale[5]]
    const other = R.name(third.p + 7)
    return {
      key, target: key, answer: third, other,
      notes: seen ? [root, third, fifth] : [root, fifth],
      offsets: seen ? [0, 3, 7, 0, 4, 7] : [0, 7], pc: R.pcOf(root.p),
      question: 'Which third keeps this chord diatonic?',
      hint: root.name + ' and ' + fifth.name + ' both belong to ' + scale[0].name + ' major. Fill the gap with a note from the same scale.',
      why: root.name + 'm takes steps 2, 4 and 6. All three are in the key. Hear it again. The second time ' +
        third.name + ' rises to ' + other + '. That one fret takes the major chord outside the key.'
    }
  }
  // Keep the actual glass on the key that the player is looking at.
  const [from, to] = seen ? [R.move(key, 'key', -2), key] : [key, R.move(key, 'key', 2)]
  const phrase = k => [0, 2, 1].map(i => R.ladder(k)[i])
  const a = phrase(from), b = phrase(to)
  return {
    key: from, target: to, answer: b[1], other: R.ladder(to)[3].name,
    before: a, notes: seen ? b : a, pc: R.pcOf(from.home), offsets: [0, 4, 2, 2, 6, 4],
    question: 'If ' + a[0].name + ' moves up to ' + b[0].name + ', where does ' + a[1].name + ' go?',
    hint: 'Sing ' + names(a) + '. Move the whole line two frets higher. Find the middle note by ear.',
    why: names(a) + ' becomes ' + names(b) + '. Each note goes up two frets. The line still climbs four and falls two. Turn the glass and listen again.'
  }
}

export function circleWords(P, K, circle) {
  const ordinary = circle(P, K)
  return o => {
    const term = o.term ?? o.to
    if (!['diatonic', 'transposition'].includes(term)) return ordinary(o)
    const diatonic = term === 'diatonic', { el } = P
    let seen = !!o.seen, tried = ''
    const me = ordinary({ ...o, how: 'key', view: 'notes', scale: 'major' })
    const { loose, drawn, fresh, scene, touch, tall } = me
    // At the wheel's diagonals, adjacent 9.3 mm pieces need 26 mm of
    // radius to keep even their square bounds apart. Leave room for the rim.
    me.tall = (k, u) => Math.max(tall(k, u), 72 * k + u)
    const study = () => example(me.key, diatonic, seen)
    const play = () => {
      if (K.playing()) return K.hush()
      const e = study(), line = fingering(P.instrument(), e.pc, e.offsets)
      if (!line) return
      K.perform(line.map(({ s, f }, i) => ({ s, f, t: i * .45 + (i >= 3 ? .45 : 0), d: .44 })))
    }
    function reveal(show, pc) {
      const e = study()
      K.hush()
      fresh()
      tried = pc == null || pc === R.pcOf(e.answer.p) ? '' :
        R.round(me.key).find(w => w.pc === pc).name + ' was your note. '
      seen = show
      P.change({ tonic: R.tonicOf((show ? e.target : e.key).home), scale: 'major' })
    }
    me.fresh = () => { fresh(); tried = ''; seen = false }
    me.play = play
    me.touch = (s, f, asking) => {
      if (seen) return touch(s, f, asking)
      if (!asking) reveal(true, R.mod(P.instrument().midi[s] + f))
      return true
    }
    // Keep the seven neighbours and the one-string scale. Raise the
    // members of the example, with the same shapes on the neck below.
    function roles() {
      const e = study()
      return new Map(e.notes.map((note, i) => [R.pcOf(note.p),
        !i ? diatonic ? 'root' : 'home' : seen && i === 1 ? 'colour' : 'tone']))
    }
    me.scene = st => {
      const s = scene(st), raised = roles()
      return { ...s, ink: [], notes: s.notes.map(n => {
        const role = raised.get(n.pc)
        return { ...n, role: role || 'rest', label: role ? n.name : '', solid: !!role }
      }) }
    }
    me.loose = g => {
      const raised = roles()
      return loose(g).map((p, i) => {
        const at = me.at[i], role = raised.get(at.pc)
        return { ...p, role: role || (at.up === 0 ? 'home' : 'tone'), solid: !!role && at.up !== 12 }
      })
    }
    me.drawn = g => {
      const e = study()
      return drawn(g).filter(m => m.id !== 'mv' && m.id !== 'mt').map(m => {
        if (m.id !== 'cap') return m
        const text = diatonic && !seen ? e.notes[0].name + '   ·   ?   ·   ' + e.notes[1].name :
          !diatonic && seen ? names(e.before) + '    →    ' + names(e.notes) : names(e.notes)
        return { ...m, text, a: 1, size: m.size + 1, weight: 650 }
      })
    }
    me.words = () => {
      const e = study(), hear = K.playKeyOf(K.playing(), 'Hear it', play)
      hear.disabled = !K.playing() && !fingering(P.instrument(), e.pc, e.offsets)
      me.selection = { seen, how: 'key' }
      return [K.head('circle', diatonic ? 'Diatonic' : 'Transposition'),
        el('h1', {}, seen ? names(e.notes) : e.question),
        el('p.read.ask', {}, seen ? tried + e.why : e.hint),
        el('div.keys', {}, hear,
          seen ? K.key('Ask again', () => reveal(false)) : K.key('Show me', () => reveal(true)),
          K.key('On the neck', () => P.take({ tonic: R.tonicOf(me.key.home), scale: 'major' }), { 'data-k': 'itake' })),
        el('p.note', {}, K.homeKey(me), ' major. ', seen ? 'Turn the glass to try another key.' : 'Choose below or play a fret.'),
        K.homes(me),
        !seen && el('div.keys', {}, [e.answer.name, e.other].sort().map(label =>
          K.key(label, () => reveal(true, R.pcOf(R.placeOf(label))), { 'data-k': 'iChoice' + R.pcOf(R.placeOf(label)) }))),
        hear.disabled && el('p.note', {}, 'The whole line is out of reach on this neck.')]
    }
    return me
  }
}

// IV and V have no pitches in common. One small movement can describe the
// change. Let the original arranger choose a register for this instrument.
export function changes(tonic) {
  const chords = R.family(major(tonic))
  const events = [3, 4, 5, 4].map((i, bar) => ({ name: chords[i].name, bar, section: 0 }))
  return { song: { title: 'IV · V · vi · V', key: { tonic, scale: 'major' }, events }, pos: 0 }
}

export function lineWords(P, K, line) {
  const ordinary = line(P, K)
  return o => {
    if ((o.term ?? o.to) !== 'playing-over-changes') return ordinary(o)
    const { el } = P, own = P.songAt?.()
    let song = false, tonic = o.tonic || P.state().tonic
    const me = {}
    // The standard player keeps the example, user edits, listening choices
    // and practice states together. Rebuild it only on changing the source.
    function open(seen) {
      const source = song ? own : changes(tonic)
      const page = line({ ...P, songAt: () => source }, K)({ seen })
      Object.defineProperties(me, Object.getOwnPropertyDescriptors(page))
      me.scene = st => {
        if (!song && st.tonic !== tonic) {
          tonic = st.tonic
          page.end()
          open(false)
          return me.scene(st)
        }
        return page.scene(st)
      }
      me.words = () => {
        const nodes = page.words(), cols = page.line()
        const complete = cols.every(a => a.p)
        me.selection = { seen: complete && !song }
        if (!song && !complete && !page.practice) {
          const [a, b] = cols, start = chordName(a.c, a.p.midi)
          nodes[1].textContent = 'Can one note give away the change to ' + b.c.name + '?'
          nodes[2].textContent = 'Hold ' + start + ' over ' + a.c.name + '. As ' + b.c.name +
            ' arrives, play a nearby note in that chord. Listen for the moment your line turns with the band.'
        }
        // Replace the default G–C shortcut with the return to this example.
        const more = nodes.find(n => n?.classList.contains('more_'))
        more.querySelector('[data-k=iGtoC],[data-k=iOpensong]')?.remove()
        if (own) more.append(K.key(song ? 'Back to the example' : 'Open song', () => {
          page.end()
          song = !song
          open(false)
          P.change(me.begin())
        }, { 'data-k': song ? 'iStudy' : 'iover' }))
        if (!song) nodes.push(el('p.note', {}, K.homeKey(me), ' major'), K.homes(me))
        nodes.push(K.key('On the neck', () => P.take(source.song.key), { 'data-k': 'itake' }))
        return nodes
      }
    }
    open(!!o.seen)
    return me
  }
}
