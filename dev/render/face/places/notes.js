// Physical frets, including the first playable fret of a short or capoed string.
// inst is model.instrument(state). last is the last fret visible on the sheet.
import { low, playable } from '../kit.js'

export function place(inst, last, s, f) {
  if (!Number.isInteger(s) || !Number.isInteger(f) || f > last || !playable(inst, s, f)) return null
  return { s, f, midi: inst.midi[s] + f }
}

export function matches(inst, last, at) {
  const same = [], up = [], down = []
  // Read the place again in case its tuning changed. Each pitch has at most
  // one possible fret on a string. A second octave is outside this question.
  const ref = at && place(inst, last, at.s, at.f)
  if (ref) for (let s = 0; s < inst.n; s++) {
    const f = ref.midi - inst.midi[s]
    const unison = place(inst, last, s, f)
    const higher = place(inst, last, s, f + 12)
    const lower = place(inst, last, s, f - 12)
    if (unison && s !== ref.s) same.push(unison)
    if (higher) up.push(higher)
    if (lower) down.push(lower)
  }
  return { same, octave: [...down, ...up], up, down }
}

// A named pitch class keeps the register nearest the one just heard. When
// there is a choice, prefer a pitch with both kinds of answer in the window.
// String 2 open from string 4 shows both gaps on a standard guitar. Derive
// the distance from the tuning so that the same choice works after retuning.
export function anchor(inst, last, pc = null, near = null) {
  const second = inst.n - 2, open = inst.midi[second] + low(inst, second)
  let best = null, distance = Infinity, usefulness = -1
  for (let s = 0; s < inst.n; s++) {
    for (let f = low(inst, s); f <= Math.min(last, inst.frets); f++) {
      const midi = inst.midi[s] + f
      if (pc != null && midi % 12 !== pc) continue
      const d = near == null ? 0 : Math.abs(near - midi)
      if (d > distance) continue
      const at = { s, f, midi }, { same, octave } = matches(inst, last, at)
      const value = (same.length ? 8 : 0) + (octave.length ? 4 : 0) +
        (s === inst.n - 4 && midi === open ? 2 : 0) + (same.length > 1 ? 1 : 0)
      if (d < distance || value > usefulness) {
        best = at
        distance = d
        usefulness = value
      }
    }
  }
  return best
}

// Count a fret or a string crossing as one move. On a tie cross fewer
// strings. String numbers run opposite to the engine's row index, in either hand.
export function correction(guess, targets) {
  let best = null, distance = Infinity
  for (const target of targets) {
    const strings = guess.s - target.s, frets = target.f - guess.f
    const d = Math.abs(strings) + Math.abs(frets)
    if (d < distance || (d === distance && Math.abs(strings) < Math.abs(best.strings))) {
      distance = d
      best = { target, strings, frets }
    }
  }
  return best
}
