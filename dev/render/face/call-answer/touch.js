// Phrase the recorded strings on the page. The band's spontaneous lead
// has its own player, amp and clock. No extra voice doubles that lead.
import * as sound from '../sound.js'
import { keyOf } from '../kit.js'

export function touch(notes, source, style, guitar) {
  const heavy = /metal|thrash|gallop|djent|lowriff|doom|punk|hardcore|thall/.test(style)
  const strengths = source.map(n => n.v).filter(Number.isFinite)
  const mean = strengths.reduce((s, v) => s + v, 0) / (strengths.length || 1)
  return notes.map((n, i) => {
    const p = notes[i-1], next = notes[i+1], src = source[i]
    const span = next && next.at - n.at
    const short = span && (heavy && i === 0 || n.length < span * .55)
    const connected = p && p.length >= .75 * (n.at - p.at) && !heavy
    const slide = guitar && connected && p.s === n.s && n.f && p.f &&
      Math.abs(n.f - p.f) <= 3 && n.f !== p.f && n.length >= .2
    const emphasis = Number.isFinite(src?.v) ? Math.max(-.18, Math.min(.18, (src.v - mean) * .85)) : 0
    const v = Math.max(.42, Math.min(.97, n.v + emphasis + (slide ? -.07 : heavy && !i ? .1 : 0)))
    return { ...n, v, length: short ? Math.min(n.length, span * .42, .145) : n.length,
      scoop: slide ? Math.sign(p.m - n.m) * 65 : 0,
      sing: !!(guitar && !next && n.f && n.length > .38) }
  })
}

// A connected attack leans in from the previous fret. Start vibrato
// after the landing and release to pitch before the sound is damped.
export async function pluck(n) {
  const voice = await sound.play(keyOf(n.s, n.f), n.s, n.f, n.m, n.t, n.v, n.length)
  const pitch = voice.b.detune, t = voice.t
  if (n.scoop) {
    pitch.setValueAtTime(n.scoop, t)
    pitch.linearRampToValueAtTime(0, t + .052)
  }
  if (n.sing) {
    const span = n.length - .22
    const wave = Float32Array.from({ length: 64 }, (_, i) => {
      const x = i / 63
      return Math.sin(x * Math.PI) * 14 * Math.sin(x * span * Math.PI * 10)
    })
    pitch.setValueCurveAtTime(wave, t + .2, span)
  }
  return voice
}
