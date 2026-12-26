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
  const degree = feature[state.scale] || 3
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
  const call = (previous = [], again = false) => {
    // Reuse spacing and direction from the last phrase only. Simply asking
    // again never makes the hand travel further or the phrase longer.
    const notes = again ? [nearby, c, a] : [a, c, a]
    const beat = 60 / state.tempo
    const times = [0, again ? .75 : .5, again ? 1.25 : 1.75]
    for (let j = 1; j < Math.min(previous.length, 6); j++) {
      const gap = (previous[j].f - previous[j - 1].f) / 48000 / beat
      times[j] = times[j - 1] + Math.max(.25, Math.min(1, Math.round(gap * 4) / 4))
      if (j >= notes.length) {
        const step = previous[j].m - previous[j - 1].m
        const from = notes.at(-1).m
        const answer = best(reach.filter(n => n.m !== from || !step),
          n => Math.abs((n.m - from) - step) + Math.abs(n.f - middle) * .2)
        notes.push(answer ?? a)
      }
    }
    if (previous.length === 2) notes.length = 2
    return notes.map((p, j) => ({ ...p, at: times[j] * beat,
      length: (j + 1 === notes.length ? 1 : (times[j + 1] - times[j]) * .85) * beat,
      v: p === c ? .9 : j ? .65 : .76 }))
  }
  const hint = state.scale === 'dorian' ? 'Hear the ' + name(target) + ' against ' + name(home) + ' minor.' :
    'Listen for ' + name(target) + ' in the call.'
  const changed = feature[state.scale] || over.own(state.scale).length || state.scale === 'blues'
  return { name, title: keyWords(k), hint, call, place, target, home, changed, reach }
}
