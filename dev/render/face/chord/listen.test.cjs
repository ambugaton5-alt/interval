'use strict'
// With serve.mjs running. The worklet listens to the final gain after the
// page limiter. No microphone, audio files or running page are needed.
const { chromium } = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')
const recorder = `
class ChordCapture extends AudioWorkletProcessor {
  process(inputs) {
    const x = inputs[0][0]
    if (x) {
      if (!this.pos) this.buf = new Float32Array(2048)
      this.buf.set(x, this.pos || 0)
      this.pos = ((this.pos || 0) + x.length) % this.buf.length
      if (!this.pos) this.port.postMessage([currentFrame + x.length, this.buf], [this.buf.buffer])
    }
    return true
  }
}
registerProcessor('capture', ChordCapture)`

// Wrap the real exports on the disposable page to observe arguments and
// to hold one load pending. All samples still pass through sound.play.
const observe = `
import * as real from './sound.js?live'
export * from './sound.js?live'
export async function ready(places) {
  if (window.gate) await gate
  return real.ready(places)
}
export async function play(...args) {
  const v = await real.play(...args)
  window.picks.push(v)
  return v
}`

async function listen(code) {
  const sound = await import('/dev/render/face/sound.js')
  const { player } = await import('/dev/render/face/chord/listen.js')
  const ctx = sound.clock(), rate = ctx.sampleRate
  const changes = [], errors = [], routed = [], starts = []
  let final, wakes = 0, opens = 0
  const connect = AudioNode.prototype.connect, start = AudioBufferSourceNode.prototype.start
  AudioNode.prototype.connect = function (to, ...rest) {
    if (to === ctx.destination) final = this
    if (to instanceof WaveShaperNode) routed.push({ source:this, to })
    return connect.call(this, to, ...rest)
  }
  AudioBufferSourceNode.prototype.start = function (t, ...rest) {
    starts.push({ voice:this, t })
    return start.call(this, t, ...rest)
  }
  await sound.open(false)
  const url = URL.createObjectURL(new Blob([code], { type:'text/javascript' }))
  await ctx.audioWorklet.addModule(url)
  URL.revokeObjectURL(url)
  const tap = new AudioWorkletNode(ctx, 'capture', { numberOfOutputs:0 })
  const pcm = new Float32Array(rate * 60)
  let written = 0, missed = 0
  tap.port.onmessage = ({ data:[end, samples] }) => {
    if (written && written !== end - samples.length) missed++
    pcm.set(samples, end - samples.length)
    written = end
  }
  final.connect(tap)
  const p = player({
    open_() { opens++; sound.open(false) },
    playing() { changes.push(p.busy) },
    board() { return { wake() { wakes++ } } }
  }, e => errors.push(e.message))
  const wait = async done => {
    const start = performance.now()
    while (!done()) {
      if (performance.now() - start > 7000) throw Error('timed out waiting for ' + done)
      await new Promise(r => setTimeout(r, 10))
    }
  }
  const recorded = t => wait(() => written >= t * rate)
  function measure(a, b) {
    const left = Math.round(rate * a), right = Math.round(rate * b)
    let sum = 0, peak = 0, edge = 0
    for (let i = left; i < right; i++) {
      sum += pcm[i] ** 2
      peak = Math.max(peak, Math.abs(pcm[i]))
      edge = Math.max(edge, Math.abs(pcm[i] - pcm[i-1]))
    }
    return { peak, rms: Math.sqrt(sum / (right - left)), edge }
  }
  // Check the sounding fundamental, including the four out-of-bounds
  // strings, on the actual output. Search a whole tone either way.
  function pitch(t, midi) {
    let best = -Infinity, found
    for (let cents = -200; cents <= 200; cents += 5) {
      const hz = 440 * 2 ** ((midi - 69 + cents / 100) / 12)
      let sine = 0, cosine = 0
      const n = Math.round(.24 * rate)
      for (let i = 0; i < n; i++) {
        const x = pcm[Math.round((t + .045) * rate) + i] * (1 - Math.cos(2 * Math.PI * i / n))
        const angle = 2 * Math.PI * i * hz / rate
        sine += x * Math.sin(angle)
        cosine += x * Math.cos(angle)
      }
      const power = sine ** 2 + cosine ** 2
      if (power > best) { found = cents; best = power }
    }
    return found
  }
  const open = [40,45,50,55,59,64]
  sound.use({ id:'guitar', n:6, frets:22, midi:open })
  const chord = (pairs, slot) => {
    const hand = pairs.map(([s,f]) => ({ s, f, midi:open[s]+f }))
    return { notes:hand.map(p=>p.midi), hand, slot }
  }
  const fifth = chord([[1,3],[2,5]], 0)
  const triad = chord([[1,3],[2,2],[3,0]], 1)
  window.picks = []
  // Stop a cold request before loading proceeds.
  let release
  window.gate = new Promise(r => { release = r })
  const pending = p.play([fifth])
  p.stop()
  release()
  await pending
  window.gate = null
  const stale = picks.length
  async function take(list, drive = false, cut = false) {
    window.picks = []
    routed.length = 0
    starts.length = 0
    const before = changes.length
    await p.play(list, drive)
    if (!p.busy || !picks.length) throw Error('no sound ' + errors)
    const zero = picks[0].t
    const plan = picks.map(v => [v.key, v.s, v.f, v.midi, Math.round((v.t-zero)*1000)])
    const actual = picks.every(v => starts.some(q => q.voice === v.b && q.t === v.t) &&
      v.b.buffer.duration > 0 && Number.isFinite(v.b.playbackRate.value) && v.b.playbackRate.value > 0)
    const shared = routed.length === picks.length && picks.every(v =>
      routed.some(w => w.source === v.g && w.to === routed[0].to))
    let quiet
    if (cut) {
      await recorded(zero + .12)
      p.stop()
      const at = ctx.currentTime
      await recorded(at + 1)
      quiet = measure(at + .32, at + .99).peak
    } else await wait(() => !p.busy)
    await recorded(ctx.currentTime + .04)
    const measures = [...new Set(picks.map(v => v.t))].map(t => {
      const result = measure(t, t + .78)
      const hit = measure(t, t + .11), prior = measure(t - .07, t - .005)
      return { ...result, attack: hit.edge / Math.max(prior.edge, 1e-7) }
    })
    const cents = drive || !list[0].roll ? [] : picks.map(v => pitch(v.t,v.midi))
    return { plan, actual, routed:routed.length, shared, measures, quiet, cents, changes:changes.slice(before) }
  }
  const clean = await take([fifth, triad])
  const drive = await take([fifth, triad], true)
  const roll = await take([{ ...triad, roll:true }])
  const only = await take([{ ...triad, only:0, roll:true }])
  const stopped = await take([{ ...triad, roll:true }, fifth], true, true)
  // More pitches than this re-entrant instrument has strings. All eight
  // samples must be real notes, even on the four virtual strings.
  sound.use({ id:'ukulele', n:4, frets:15, midi:[67,60,64,69] })
  const outside = await take([{ hand:null, slot:0, notes:[60,62,64,67,69,72,76,79], roll:true }])
  const failedAt = picks.length
  window.gate = Promise.reject(Error('planted sample failure'))
  await p.play([fifth])
  return { clean, drive, roll, only, stopped, outside, stale, missed, wakes, opens, errors,
    busy:p.busy, failedPicks:picks.length-failedAt }
}

async function main() {
  const browser = await chromium.launch({ args:['--mute-audio','--autoplay-policy=no-user-gesture-required'] })
  try {
    const p = await browser.newPage()
    const errors = []
    p.on('pageerror', e => errors.push(e.message))
    await p.route('**/audition.html', r => r.fulfill({contentType:'text/html', body:'<script>window.IL={}</script>'}))
    await p.route('**/sound.js', r => r.fulfill({ contentType:'text/javascript', body:observe }))
    await p.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/audition.html')
    const result = await p.evaluate(listen, recorder)
    assert.deepEqual(errors, [])
    const { clean, drive, roll, only, stopped, outside } = result
    for (const [name,t] of Object.entries({clean, drive, roll, only, stopped, outside})) {
      console.log(name, t.measures.map(m => [m.peak.toFixed(4), m.rms.toFixed(4), m.attack.toFixed(1)]), 'cents', t.cents)
      assert.ok(t.actual)
      assert.deepEqual(t.changes, [true,false])
      if (t === drive || t === stopped) assert.ok(t.shared)
      else assert.equal(t.routed, 0)
      if (t !== stopped) for (const m of t.measures) assert.ok(m.peak < 1 && m.rms > .0005 && m.attack > 1)
      assert.ok(t.cents.every(x => Math.abs(x) < 45))
    }
    for (let i=0; i<2; i++) {
      const db = 20 * Math.log10(drive.measures[i].rms / clean.measures[i].rms)
      assert.ok(Math.abs(db) < 3.5, 'drive level ' + db + 'dB from clean')
    }
    assert.deepEqual(clean.plan, [[480,1,3,48,0],[481,2,5,55,0],
      [490,1,3,48,1420],[491,2,2,52,1420],[492,3,0,55,1420]])
    assert.deepEqual(drive.plan, clean.plan)
    assert.deepEqual(roll.plan, [[490,1,3,48,0],[491,2,2,52,340],[492,3,0,55,680]])
    assert.deepEqual(only.plan, [roll.plan[0]])
    assert.deepEqual(outside.plan, [60,62,64,67,69,72,76,79].map((m,i) => [480+i,i,0,m,340*i]))
    assert.ok(stopped.quiet < .0001)
    assert.equal(result.stale, 0)
    assert.equal(result.failedPicks, 0)
    assert.equal(result.missed, 0)
    assert.equal(result.busy, false)
    assert.equal(result.opens, 8)
    assert.ok(result.wakes >= 12)
    assert.deepEqual(result.errors, ['planted sample failure'])
    console.log('Recorded peak, RMS and attack ratio. Stop tail', stopped.quiet, 'PASS')
  } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
