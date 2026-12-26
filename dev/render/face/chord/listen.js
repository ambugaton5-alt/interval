import { keyOf } from '../kit.js'
import * as sound from '../sound.js'

// Distort the *sum*. A waveshaper per string would miss the interaction
// between pitches. Only these new voices leave the clean instrument bus.
function gainStage(ctx) {
  const clip = ctx.createWaveShaper(), treble = ctx.createBiquadFilter(), level = ctx.createGain()
  clip.curve = Float32Array.from({ length: 4097 }, (_, i) => Math.tanh(24 * (i / 2048 - 1)))
  clip.oversample = '2x'
  treble.type = 'lowpass'
  treble.frequency.value = 4600
  treble.Q.value = .65
  level.gain.value = .26
  clip.connect(treble).connect(level).connect(sound.desk())
  return { clip, level }
}

function score(list) {
  const events = []
  let at = 0
  for (const { notes, hand, roll, slot, only } of list) {
    const step = roll && only == null ? .34 : 0
    const release = at + step * (notes.length - 1) + 1.1
    notes.forEach((midi, i) => {
      if (only != null && i !== only) return
      // A voicing outside the hand can still be heard. Give each tone
      // its own sample voice so none damps the one before it.
      const { s, f } = hand?.[i] ?? { s: i, f: 0 }
      const t = at + step * i
      events.push({ key: keyOf(15, 10 * slot + i), s, f, midi, t, duration: release - t })
    })
    at = release + .32
  }
  return events
}

export function player(P, error) {
  let run
  function stop() {
    const take = run
    if (!take) return
    run = null
    clearTimeout(take.timer)
    for (const voice of take.voices) sound.stop(voice)
    if (take.drive) {
      const { level } = take.drive
      level.gain.setTargetAtTime(0, sound.context().currentTime, .015)
      setTimeout(() => level.disconnect(), 250)
    }
    P.playing()
    P.board().wake()
  }
  async function play(list, drive = false) {
    stop()
    const notes = score(list)
    if (!notes.length) return
    const take = run = { voices: [] }
    try {
      P.open_()
      P.playing()
      await sound.ready(notes)
      if (run !== take) return
      const ctx = sound.context()
      if (drive) take.drive = gainStage(ctx)
      const zero = ctx.currentTime + .06
      for (const { key, s, f, midi, t, duration } of notes) {
        const v = await sound.play(key, s, f, midi, zero + t, .76, duration)
        if (run !== take) { sound.stop(v); return }
        take.voices.push(v)
        if (drive) {
          v.g.disconnect()
          v.g.connect(take.drive.clip)
        }
      }
      P.board().wake()
      const end = Math.max(...take.voices.map(v => v.end))
      function finish() {
        if (run !== take) return
        const left = end - ctx.currentTime
        if (left <= 0) stop()
        else take.timer = setTimeout(finish, 1000 * left + 5)
      }
      finish()
    } catch (e) {
      if (run !== take) return
      stop()
      error(e)
    }
  }
  return { get busy() { return !!run }, play, stop }
}
