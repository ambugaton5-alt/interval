import { keyOf } from '../kit.js'
import * as sound from '../sound.js'

// Concert A is fixed in this comparison, independent of the tuner.
export const hz = midi => 440 * 2 ** ((midi - 69) / 12)

// Ideal string plucked a fraction x of the length from the bridge.
// Its triangular displacement has weights sin(nπx)/n². Velocity adds
// a factor of n. Keep twelve partials and match RMS, attack and decay.
function string(x) {
  const a = Float32Array.from({ length:13 }, (_, n) => n ? Math.sin(Math.PI * n * x) / n : 0)
  const norm = Math.hypot(...a)
  return a.map(v => v / norm)
}
export const fromBridge = { neck:.33, bridge:.08 }
const weights = { pure:[0,1], neck:string(fromBridge.neck), bridge:string(fromBridge.bridge) }

// Phase is in cycles. The ink and the oscillator use the same sine series.
export function waveform(voice, phase) {
  return weights[voice].reduce((y, a, n) => y + a * Math.sin(2 * Math.PI * n * phase), 0)
}

function tone(ctx, event, t, bus) {
  const { voice, midi, d, v = .76 } = event
  const source = ctx.createOscillator(), env = ctx.createGain()
  const a = weights[voice]
  if (voice !== 'pure') source.setPeriodicWave(ctx.createPeriodicWave(
    new Float32Array(a.length), a, { disableNormalization:true }))
  source.frequency.value = hz(midi)
  const level = .145 * v, attack = Math.min(.008, d / 4), release = Math.min(.08, d / 4)
  const decay = d - attack - release
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(level, t + attack)
  if (level) env.gain.exponentialRampToValueAtTime(level * Math.exp(-1.2 * decay), t + d - release)
  env.gain.linearRampToValueAtTime(0, t + d)
  source.connect(env).connect(bus)
  source.start(t)
  source.stop(t + d)
  return { source, t, end:t+d, event, attack, release, decay }
}

export function player(P, onError) {
  let run
  function stop() {
    const take = run
    if (!take) return
    run = null
    clearInterval(take.timer)
    for (const voice of take.samples) sound.stop(voice)
    if (take.bus) {
      const now = sound.context().currentTime
      take.bus.gain.setTargetAtTime(0, now, .003)
      for (const { source, t, end } of take.tones) {
        if (end > now) source.stop(t > now ? now : Math.min(end, now + .025))
      }
    }
    P.playing()
    P.board().wake()
  }

  async function play(events) {
    stop()
    if (!events.length) return
    const take = run = { samples:[], tones:[] }
    try {
      P.open_()
      P.playing()
      // When a whole grip is unavailable, give each voice its own
      // sample channel. Even the four-string instruments have room.
      const notes = events.filter(e => !e.voice).map(e => ({ ...e, s:e.s ?? e.part ?? 0, f:e.f ?? 0 }))
      if (notes.length) await sound.ready(notes)
      if (run !== take) return
      const ctx = sound.context(), zero = ctx.currentTime + .06
      for (const e of events) if (e.voice) {
        if (!take.bus) {
          take.bus = ctx.createGain()
          take.bus.connect(sound.desk())
        }
        take.tones.push(tone(ctx, e, zero + e.t, take.bus))
      }
      for (const { id, s, f, midi, t, d, v = .76 } of notes) {
        // Three simultaneous recorded attacks can overload the output.
        // Split their power without changing the relative dynamics.
        const level = v / Math.sqrt(notes.filter(n => n.t === t).length)
        const sample = await sound.play(keyOf(15,id), s, f, midi, zero+t, level, d)
        if (run !== take) { sound.stop(sample); return }
        take.samples.push(sample)
      }
      const end = Math.max(...take.samples.map(v => v.end), ...take.tones.map(v => v.end))
      P.board().wake()
      take.timer = setInterval(() => {
        if (run !== take) return
        if (sound.heard() >= end) stop()
        else P.board().wake()
      }, 25)
    } catch (e) {
      if (run !== take) return
      stop()
      onError(e)
    }
  }

  // sound.levels already wrote the sampled notes at their loose piece keys.
  function echo(into) {
    if (!run?.tones.length) return
    const now = sound.heard()
    for (const { t, end, event, attack, release, decay } of run.tones) {
      if (now < t || now >= end) continue
      const age = now - t, k = keyOf(15,event.id)
      const amp = age < attack ? age / attack : Math.exp(-1.2 * Math.min(decay, age - attack)) *
        Math.min(1, (end - now) / release)
      into[k] = Math.max(into[k], sound.light(amp * (event.v ?? .76), age))
    }
  }
  return { get busy() { return !!run }, play, stop, echo }
}
