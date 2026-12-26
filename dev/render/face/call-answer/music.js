// A call belongs to this neck. Find a pair (or a small turn) at one hand,
// keeping the sound that distinguishes the scale within reach.
import { makeKey, keyWords, nameOf, mod } from '../kit.js'
import { instrument } from '../model.js'
import * as over from '../over.js'

// The ruler includes more modes than the band's road book. Pick out
// the altered degree, counted from one, in those calls as well.
const feature = {
  dorianFlat2: 2, lydianAugmented: 5, locrianNatural2: 2, altered: 5,
  locrianNatural6: 6, ionianSharp5: 5, dorianSharp4: 4, lydianSharp2: 2,
  alteredFlatFlat7: 7, harmonicMajor: 6, dorianFlat5: 5, phrygianFlat4: 4,
  lydianFlat3: 3, mixolydianFlat2: 2, lydianAugmentedSharp2: 2, locrianFlatFlat7: 7
}

export function backing(state, form, event) {
  const { tonic, scale, tempo } = state
  let source, chart = 0
  if (form) {
    source = form.page ? form : over.fromApp(form)
    chart = over.barsOf(form).at(event?.section || 0, event?.bar || 0)
  } else {
    const degrees = makeKey(tonic, scale).degrees
    const minor = degrees[2].step === 3, fifth = degrees[4].step
    const mode = over.can(scale) ? scale : fifth === 6 ? 'locrian' : minor ? 'minor' : 'major'
    const style = over.can(scale) ? over.FIRST[mode] : 'swing'
    const road = over.roads(tonic, mode, style)[0]?.items[0]
    source = over.make({ tonic, scale: mode, style, road, tempo })
    // Give rarer modes their own tonic triad. A power chord would
    // put a natural fifth under both a lowered and a raised one.
    if (mode !== scale) {
      const root = source.key.split(' ')[0]
      const quality = fifth === 6 ? 'dim' : fifth === 8 ? 'aug' : minor ? 'm' : ''
      source.text = '|' + (' ' + root + quality + ' |').repeat(4)
    }
  }
  const { page, ...song } = source
  return { chart, doc: { ...song, bpm: tempo, tune: false, soloist: null, pair: null,
    loop: true, stay: true, ending: false, quiet: { ...song.quiet, lead: true } } }
}

export function hand(state) {
  const k = makeKey(state.tonic, state.scale), i = instrument(state)
  const name = m => nameOf(k, m), home = k.tpc
  const degree = feature[state.scale] || (state.scale === 'minorPentatonic' ? 2 : 3)
  const colour = over.own(state.scale)[0] ?? (state.scale === 'blues' ? 6 : k.degrees[degree - 1].step)
  const target = mod(home + colour, 12)
  const places = i.midi.flatMap((open, s) => {
    const start = Math.max(i.capo || 0, i.starts?.[s] || 0)
    return Array.from({ length: i.frets - start + 1 }, (_, j) => ({
      s, f: start + j, midi: open + start + j, m: open + start + j
    }))
  })
  const inKey = places.filter(n => k.byPc.has(n.m % 12))
  const best = (a, cost) => a.reduce((b, n) => !b || cost(n) < cost(b) ? n : b, null)
  const prefer = Math.max(6, (i.capo || 0) + 2)
  const choices = inKey.filter(c => c.m % 12 === target).flatMap(c =>
    inKey.filter(a => Math.abs(a.f - c.f) <= 3 && Math.abs(a.s - c.s) <= 1 &&
      Math.abs(a.m - c.m) <= 5 && a.m !== c.m).map(a => ({ a, c })))
  const { a, c } = best(choices, ({ a, c }) =>
    Math.abs(c.f - prefer) + Math.abs(a.f - prefer) + Math.abs(c.m - 60) * .24 +
    Math.abs(Math.abs(a.m - c.m) - 2) + (a.m % 12 === home ? -3 : 0) +
    (a.m < c.m ? 0 : 1) + (!a.f || !c.f ? 3 : 0))
  const middle = (a.f + c.f) / 2
  const place = m => m === a.m ? a : m === c.m ? c :
    best(places.filter(n => n.m === m), n => Math.abs(n.f - middle))
  const low = Math.round(middle - 1.5)
  const reach = inKey.filter(n => n.f >= low && n.f <= low + 3 &&
    Math.abs(n.s - c.s) <= 1 && Math.abs(n.m - c.m) <= 5)
  const nearby = best(reach.filter(n => n.m !== a.m && n.m !== c.m),
    n => Math.abs(c.m - n.m) + Math.abs(a.m - n.m) + Math.abs(n.f - middle)) ?? a
  // Fit the whole gesture before playing its first note. A greedy choice
  // can start a climb on the highest fret, with nowhere left to go.
  function answer(line) {
    let paths = [{ notes: [], colour: false, cost: 0 }]
    for (const [j, heard] of line.entries()) {
      // Only the last pitch and presence of the colour affect later choices.
      const next = new Map()
      for (const path of paths) for (const n of reach) {
        const colour = path.colour || n.m === c.m
        const id = n.m + '/' + colour
        let cost = path.cost + Math.abs(n.f - middle) * .1
        if (j === 0) cost += Math.abs(n.m - heard.m) * .2
        else {
          const want = heard.m - line[j - 1].m
          const step = n.m - path.notes.at(-1).m
          if (Math.sign(step) !== Math.sign(want)) cost += 20
          cost += Math.abs(step - want)
        }
        if (!next.has(id) || next.get(id).cost > cost)
          next.set(id, { notes: [...path.notes, n], colour, cost })
      }
      paths = [...next.values()]
    }
    return best(paths.filter(p => p.colour), p => p.cost).notes
  }
  const call = (previous = [], again = false) => {
    // Two reports of one pick mustn't grow the next call. Keep the
    // original hearing on screen. This only shapes the requested example.
    const phrase = []
    for (const n of previous) {
      const last = phrase.at(-1)
      if (last && last.m === n.m && n.f - last.f < .08 * 48000) continue
      phrase.push(n)
    }
    const line = phrase.slice(-6)
    const beat = 60 / state.tempo
    if (line.length < 2) {
      const times = [0, again ? .75 : .5, again ? 1.25 : 1.75]
      return [again ? nearby : a, c, a].map((p, j) => ({ ...p, at: times[j] * beat,
        length: (j === 2 ? 1 : (times[j + 1] - times[j]) * .85) * beat,
        v: p === c ? .9 : j ? .65 : .76 }))
    }
    // Keep the internal rests as well as the onsets. Let a short pick
    // end before the next beat even when there's a long gap to fill.
    let at = 0
    return answer(line).map((p, j) => {
      const n = line[j], next = line[j + 1]
      const gap = next && Number.isFinite(n.f) && Number.isFinite(next.f)
        ? (next.f - n.f) / 48000 / beat : 1
      const space = Math.max(.25, Math.min(2, Math.round(gap * 12) / 12))
      const hold = next ? space * .85 : 1
      const length = n.len > 0 ? Math.min(hold, Math.max(.2, n.len)) : hold
      const note = { ...p, at, length: length * beat, v: p.m === c.m ? .9 : j ? .65 : .76 }
      at += space * beat
      return note
    })
  }
  const note = name(target), root = name(home)
  const hint = ({
    dorian: 'Hear the ' + note + ' against ' + root + ' minor.',
    phrygian: 'Hear the half step between ' + root + ' and ' + note + '.',
    minorPentatonic: 'Let ' + note + ' ring against ' + root + ' minor.',
    lydian: 'Listen for the raised fourth, ' + note + '.',
    mixolydian: 'Hear ' + note + ' a whole step below ' + root + '.',
    blues: 'Listen for the blue note, ' + note + '.'
  })[state.scale] || 'Listen for ' + note + ' in the call.'
  const changed = feature[state.scale] || over.own(state.scale).length || state.scale === 'blues'
  return { name, scale: new Set(k.byPc.keys()), guitar: i.family === 'guitar', title: keyWords(k), hint, call, place, target, home, changed, reach }
}
