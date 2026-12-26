// Two strings laid out by pitch. The second string is blank until you try it.
import * as model from '../model.js'
import { anchor, matches, place, correction } from './notes.js'
import { print } from './rulers.js'

export const entry = {
  id: 'places', subject: 'The neck', terms: ['unison', 'octave', 'pitch', 'pitch-class'],
  name: 'One sound, several places', ask: 'Can you play this pitch on another string?',
  words: 'Find a note, exact unison, same pitch, octaves, tuning, drop D, the same sound moves'
}
export const thumbnail = '<svg class="thumb" viewBox="0 0 168 60" aria-hidden="true"><path d="M15 18H142M68 42H142M15 12v12m13-10v8m13-8v8m13-8v8m14-10v12m13-10v8m13-8v8m13-8v8m13-8v8M68 36v12m13-10v8m13-8v8m13-8v8m13-8v8M142 18V42" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="142" cy="18" r="6" fill="#4664bd"/><circle cx="142" cy="42" r="6" fill="#ab680c"/></svg>'
const names = 'C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' ')
const letter = m => names[m % 12], note = m => letter(m) + (Math.floor(m / 12) - 1)
const equal = (a, b) => a && b && a.s === b.s && a.f === b.f
const count = (n, word) => Math.abs(n) + ' ' + word + (Math.abs(n) === 1 ? '' : 's')
const modes = [['same', 'Same pitch'], ['octave', 'One octave'], ['name', 'Any octave']]

export function places(P, K) {
  const { el } = P
  return function open(o) {
    let kind = o.route?.kind === 'tuning' ? 'same' : o.route?.kind || 'same'
    let it, at, guess, dest, choosing = false, all = false, change = '', found = []
    const number = p => it.n - p.s
    const here = p => 'string ' + number(p) + ', fret ' + p.f
    const get = (s, f) => place(it, it.frets, s, f)
    const clear = () => { guess = dest = null; found = []; all = choosing = false; change = '' }
    // The other place is printed from the start. Another one can still be tried on the neck.
    const lead = () => { if (inName()) all = true; dest = next(options()) }
    const start = p => { clear(); at = p; lead(); P.redraw() }
    const inName = () => kind === 'name'
    function options() {
      if (!inName()) return matches(it, it.frets, at)[kind]
      const list = []
      for (let s = 0; s < it.n; s++) for (let f = 0; f <= it.frets; f++) {
        const p = get(s, f)
        if (p && (p.midi - at.midi) % 12 === 0) list.push(p)
      }
      return list
    }
    function next(list) {
      return list.slice().sort((a, b) => Math.abs(a.s - at.s) - Math.abs(b.s - at.s) || a.f - b.f)[0]
    }
    function tune(rig) {
      if (it === rig) return
      const before = it, was = at, other = dest, shown = all
      it = rig
      if (!before) {
        at = anchor(it, it.frets)
        if (o.route?.kind === 'tuning' && it.id === 'guitar') {
          const f = Math.max(it.capo, 2)
          at = get(1, f)
        }
        lead()
        return
      }
      clear()
      const held = get(was.s, was.midi - it.midi[was.s])
      at = held || anchor(it, it.frets, was.midi % 12, was.midi) || anchor(it, it.frets)
      if (at.midi !== was.midi) {
        change = note(was.midi) + ' is out of reach in this tuning. Try ' + note(at.midi) + '.'
        return
      }
      if (other) dest = options().find(p => p.s === other.s && p.midi === other.midi) || next(options())
      all = shown
      const moved = [was, other].filter(Boolean).map(p => {
        const now = get(p.s, p.midi - it.midi[p.s])
        if (now && now.f === p.f && it.n === before.n) return ''
        return now ? note(p.midi) + ' on string ' + number(now) + ' moves from fret ' + p.f + ' to fret ' + now.f + '.' :
          note(p.midi) + ' no longer fits on the old string.'
      })
      change = moved.filter(Boolean).join(' ') || (other ? 'Those two places still work.' : '')
    }
    function tryAt(p) {
      K.hush()
      if (choosing) return start(p)
      if (!inName() && equal(p, at)) return
      guess = p
      dest = correction(guess, options())?.target
      if (inName() && equal(guess, dest) && !found.some(x => equal(x, p))) found.push(p)
      P.redraw()
    }
    function instruction() {
      if (choosing) return 'Press a string anywhere on the neck. That sound becomes your starting point.'
      if (!dest && o.route?.kind === 'tuning' && kind === 'same' && options().some(p => p.s === 0))
        return 'Find ' + note(at.midi) + ' on string ' + it.n + '. Then change the tuning below and follow the note.'
      if (inName()) return 'Find ' + letter(at.midi) + ' anywhere on the neck. Keep the name and try another string or another octave.'
      if (kind === 'octave') return 'Keep the name. Find the note one octave higher or lower. Listen for the change in pitch.'
      return 'Keep the pitch exactly where it is. Press another string where you think it will sound the same.'
    }
    function explain() {
      if (choosing) return ''
      if (!dest) return options().length ? (o.route?.kind === 'tuning' ? 'Try another tuning below. Where does the same pitch go?' : '') :
        'There’s no other place for that sound here. Choose a different starting note.'
      const m = guess && guess.midi - at.midi
      if (guess && !equal(guess, dest)) {
        const { strings, frets } = correction(guess, [dest])
        const what = !m ? 'That’s the same pitch.' : m % 12 === 0 ?
          'That’s ' + count(m / 12, 'octave') + (m > 0 ? ' higher.' : ' lower.') : ''
        return [note(guess.midi) + ' at ' + here(guess) + '.', what,
          (strings ? 'Move ' + count(strings, 'string') + ' to string ' + number(dest) : 'Stay on this string') +
          (frets ? ' and go ' + count(frets, 'fret') + (frets > 0 ? ' towards the body' : ' towards the nut') : ' at the same fret') +
          ' for ' + note(dest.midi) + '.'].filter(Boolean).join(' ')
      }
      if (inName()) return note(dest.midi) + ' on ' + here(dest) + '. Try a different ' + letter(dest.midi) + '.'
      if (kind === 'octave') return note(dest.midi) + ' is one octave ' + (dest.midi > at.midi ? 'above ' : 'below ') + note(at.midi) + '. Play the two in turn. The higher note vibrates twice as fast.'
      const offset = (it.midi[dest.s] - it.midi[at.s]), d = dest.f - at.f
      if (it.starts?.[dest.s] || it.starts?.[at.s]) return 'The short string starts at fret ' + Math.max(it.starts[dest.s], it.starts[at.s]) + '. Compare the frets that are left on each string.'
      const start = it.capo ? 'At the capo, string ' : 'Played open, string '
      return !offset ? 'These strings start on the same pitch. The same fret keeps them together.' :
        start + number(dest) + ' is ' + count(offset, 'half step') + (offset > 0 ? ' higher' : ' lower') + ' than string ' + number(at) +
        '. Use ' + count(d, 'fret') + (d > 0 ? ' more' : ' fewer') + ' to meet at ' + note(at.midi) + '.' +
        (optionsForNext() ? ' Start there and the same move works again.' : '')
    }
    function optionsForNext() {
      return Math.abs(dest.s - at.s) === 1 &&
        matches(it, it.frets, dest).same.some(p => p.s - dest.s === dest.s - at.s)
    }
    function play() {
      if (K.playing()) return K.hush()
      const sound = choosing ? [at] : inName() ? [dest || at] : [at, dest].filter(Boolean)
      K.perform(sound.map((p, j) => ({ ...p, t: j * .96, d: .86 })))
    }
    const me = {
      kind: 'idea', id: 'places', name: entry.name, total: 1, spill: true,
      least: () => it.frets, tall: (k, u) => 69 * k + 6 * u, side: () => 0,
      begin: () => ({ tab: 'neck', show: 'root', from: null, to: null, labels: 'notes', box: null }),
      scene(s) {
        tune(model.instrument(s))
        const base = model.scene(model.clean({ ...s, show: 'root', tab: 'neck', octaves: false, box: null }))
        const notes = []
        function put(p, role, solid = false) {
          if (!p || notes.some(n => equal(p, n))) return
          const label = note(p.midi)
          notes.push({ ...p, name: label, label, degree: '', role, solid, dim: false })
        }
        if (!inName()) put(at, 'home', true)
        if (!choosing) {
          put(dest, 'colour')
          put(guess, 'root')
          for (const p of all ? options() : found) put(p, 'tone')
        }
        return { ...base, title: entry.name, caption: '', notes, ink: [], plays: [], ahead: [], key: [] }
      },
      loose: () => [],
      drawn: g => print(g, P, it, note, kind, at, choosing ? null : dest, choosing),
      draw(g, svg) { svg.replaceChildren() },
      spot() {      // the sound you had, and the place you found for it
        if (choosing) return null
        if (!dest) return { ask: true }
        const one = p => [{ s: p.s, f: p.f }]
        return all || inName() ? null : { compare: [one(at), one(dest)] }
      },
      touch(s, f, asking) {
        const p = get(s, f)
        if (!p) return false
        if (!asking) tryAt(p)
        return true
      },
      play,
      words() {
        me.selection = { kind };
        const list = options(), label = note(at.midi)
        const tunings = model.controls(P.state()).find(c => c.id === 'tuning').items
        const tuneKey = el('select', { 'data-k': 'places-tuning', 'aria-label': 'Tuning',
          style: 'font:inherit;color:inherit;background:transparent;border:0;border-bottom:1px solid currentColor;max-width:100%' },
          tunings.map(t => el('option', { value: t.id, style: 'color:#25221f;background:#eeeae0' }, [t.name, t.sub].filter(Boolean).join(' · '))))
        tuneKey.value = P.state().tuning
        tuneKey.onchange = () => { K.hush(); P.change({ tuning: tuneKey.value }) }
        return [K.head('picture', entry.name),
          el('h1', {}, choosing ? 'Choose a sound' : inName() ? 'Every ' + letter(at.midi) : label + ' on string ' + number(at)),
          el('p.read', {}, dest && !choosing && !inName() ? (kind === 'same' ? 'Compare where the strings start. Each mark is one fret. Both paths end on the same pitch.' : 'Each mark is a half step. The violet line joins two notes twelve half steps apart.') : instruction()),
          el('div.keys', {}, K.playKey(dest && !choosing && !inName() ? 'Hear both' : 'Hear it', play),
            K.key(choosing ? 'Keep this note' : 'Choose a sound', () => { K.hush(); choosing = !choosing; P.redraw() })),
          K.swap('Show', modes, kind, id => { K.hush(); kind = id; start(at) }),
          !choosing && list.length ? el('div.more_', {},
            K.key(all ? 'Show one' : 'Show all', () => { if (all) { clear(); lead() } else { all = true; dest ||= next(list) } P.redraw() }),
            dest && !inName() ? K.key('Start there', () => start(dest)) : null,
            null) : null,
          el('p.told', { 'aria-live': 'polite' }, explain()),
          el('h3', {}, 'Tuning'), tuneKey,
          el('p.note', {}, change || (it.capo ? 'Capo at fret ' + it.capo + '. ' : '') +
            (o.route?.kind === 'tuning' ? 'Change the tuning and watch the fret numbers.' : 'Change the tuning here. Close the picture to put it back.'))]
      }
    }
    return me
  }
}
