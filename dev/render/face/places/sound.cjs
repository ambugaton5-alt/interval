'use strict'
// With serve.mjs running, node dev/render/face/places/sound.cjs.
// Read the actual page at its last gain, after the room and compressors.
const { chromium } = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')

async function measure() {
  const sound = await import('/dev/render/face/sound.js')
  const ctx = sound.clock(), sr = ctx.sampleRate
  const url = URL.createObjectURL(new Blob([`
    registerProcessor('probe', class extends AudioWorkletProcessor {
      process([channels]) {
        if (channels?.[0]) this.port.postMessage([currentFrame, channels[0]])
        return true
      }
    })
  `], { type: 'text/javascript' }))
  await ctx.audioWorklet.addModule(url)
  URL.revokeObjectURL(url)
  const meter = new AudioWorkletNode(ctx, 'probe', { numberOfOutputs: 0 })
  const pcm = new Float32Array(60 * sr)
  meter.port.onmessage = ({ data: [at, block] }) => pcm.set(block, at)
  const connect = AudioNode.prototype.connect
  AudioNode.prototype.connect = function (to, ...args) {
    if (to === ctx.destination) connect.call(this, meter)
    return connect.call(this, to, ...args)
  }
  await sound.open(false)
  AudioNode.prototype.connect = connect
  await ctx.resume()

  // Find the strongest frequency from 90 to 560 Hz without reading the notes
  // on the page. Ignore the first 100 ms of pick noise on each string.
  function analyse(time) {
    const from = Math.round((time + .1) * sr)
    const samples = pcm.subarray(from, from + Math.round(.4 * sr))
    let best = 0, hz = 0, peak = 0
    for (const sample of samples) peak = Math.max(peak, Math.abs(sample))
    for (let f = 90; f <= 560; f++) {
      const step = 2 * Math.PI * f / sr
      const c = Math.cos(step), s = Math.sin(step)
      let x = 1, y = 0, a = 0, b = 0
      for (const v of samples) {
        a += x * v
        b += y * v
        const prev = x
        x = c * x - s * y
        y = s * prev + c * y
      }
      if (a*a + b*b > best) { best = a*a + b*b; hz = f }
    }
    return { hz, peak: +peak.toFixed(5) }
  }

  const start = AudioBufferSourceNode.prototype.start
  let times, raised
  AudioBufferSourceNode.prototype.start = function (at, ...args) {
    // Plant a one-fret error in the second recording only. Leave the two
    // positions and the labels intact, so an inspection of MIDI alone misses it.
    if (raised && times.length === 1) this.playbackRate.value *= 2 ** (1 / 12)
    start.call(this, at, ...args)
    times.push(at)
  }
  stage.change({ inst: 'guitar', tuning: 'standard', capo: 0, volume: .8 })
  stage.showIdea('places')
  const click = key => document.querySelector('#idea [data-k="' + key + '"]').click()
  const pause = ms => new Promise(done => setTimeout(done, ms))
  async function pair(kind, s, f, fault = false) {
    times = []
    raised = fault
    click('iFind' + kind)
    stage.ex.touch(s, f)
    click('iplay')
    for (let i = 0; stage.atlas.playing && i < 350; i++) await pause(30)
    await pause(120)
    if (times.length !== 2 || stage.atlas.playing) throw Error('Expected two notes and silence')
    return times.map(analyse)
  }
  const unison = await pair('same', 3, 4)
  const higher = await pair('octave', 5, 7)
  const lower = await pair('octave', 1, 2)
  const fault = await pair('same', 3, 4, true)
  return { unison, higher, lower, fault }
}

;(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  try {
    const page = await browser.newPage({ viewport: { width: 1720, height: 900 } })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat')
    await page.waitForFunction(() => window.stage?.library)
    const result = await page.evaluate(measure)
    console.log(result)
    assert.deepEqual(errors, [])
    const b = 440 * 2 ** (-10 / 12)
    const verify = (pair, factor) => {
      assert.ok(pair.every(n => n.peak > .01 && n.peak < 1), 'sound missing or clipped')
      assert.ok(Math.abs(pair[0].hz - b) < 4, 'wrong starting pitch')
      assert.ok(Math.abs(pair[1].hz - b * factor) < 4, 'wrong second pitch')
    }
    verify(result.unison, 1)
    verify(result.higher, 2)
    verify(result.lower, .5)
    assert.throws(() => verify(result.fault, 1), /wrong second pitch/)
    console.log('B3 on two strings, both neighbouring octaves and a planted one-fret pitch error checked.')
  } finally { await browser.close() }
})().catch(e => { console.error(e); process.exitCode = 1 })
