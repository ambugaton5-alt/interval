'use strict'
// Run with serve.mjs. Optional WAV=/somewhere/tones.wav saves the matched
// pair as heard at the last gain node. Chromium's speakers stay muted.
const { chromium } = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')
const { writeFileSync } = require('node:fs')

const recorder = `
registerProcessor('capture', class extends AudioWorkletProcessor {
  process(inputs, outputs) {
    const x = inputs[0][0] || outputs[0][0]
    if (!this.i) this.block = new Float32Array(2048)
    this.block.set(x, this.i || 0)
    this.i = ((this.i || 0) + x.length) % this.block.length
    if (!this.i) this.port.postMessage([currentFrame + x.length, this.block], [this.block.buffer])
    return true
  }
})`

async function listen({ code, save, examples }) {
  const sound = await import('/dev/render/face/sound.js')
  const { player, hz, waveform } = await import('/dev/render/face/pitch/listen.js')
  const ctx = sound.clock(), rate = ctx.sampleRate
  const connect = AudioNode.prototype.connect
  let final
  AudioNode.prototype.connect = function(to, ...args) {
    if (to === ctx.destination) final = this
    return connect.call(this, to, ...args)
  }
  await sound.open(false)
  AudioNode.prototype.connect = connect
  const url = URL.createObjectURL(new Blob([code], { type:'text/javascript' }))
  await ctx.audioWorklet.addModule(url)
  URL.revokeObjectURL(url)
  const tap = new AudioWorkletNode(ctx, 'capture')
  const pcm = new Float32Array(rate * 60)
  let written = 0, missed = 0
  tap.port.onmessage = ({ data:[end, x] }) => {
    if (written && written !== end - x.length) missed++
    pcm.set(x, end - x.length)
    written = end
  }
  final.connect(tap)
  tap.connect(ctx.destination) // silent output keeps the capture clock running
  const until = async test => {
    const start = performance.now()
    while (!test()) {
      if (performance.now() - start > 8000) throw Error('Timed out waiting for ' + test)
      await new Promise(r => setTimeout(r, 10))
    }
  }
  const recorded = t => until(() => written >= t * rate)
  await recorded(ctx.currentTime + .1)
  const errors = [], busy = [], samples = []
  let lights
  const p = player({
    open_() { sound.open(false) },
    playing() { busy.push(p.busy) },
    board() { return { wake() {
      const into = new Float32Array(512)
      sound.levels(into)
      p.echo(into)
      into.forEach((v, i) => { if (v > 0) lights.add(i - 480) })
    } } }
  }, e => errors.push(e.message))

  // Corrupt the oscillators themselves. The MIDI events and ink do not change.
  let fault, firstWave
  const start = OscillatorNode.prototype.start, setWave = OscillatorNode.prototype.setPeriodicWave
  OscillatorNode.prototype.start = function(t) {
    if (fault === 'pitch') this.frequency.value *= 1.059463
    samples.push(t)
    return start.call(this, t)
  }
  OscillatorNode.prototype.setPeriodicWave = function(w) {
    firstWave ??= w
    return setWave.call(this, fault === 'colour' ? firstWave : w)
  }
  const strike = AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start = function(t, ...args) {
    samples.push(t)
    return strike.call(this, t, ...args)
  }
  function slice(t, d) {
    return pcm.subarray(Math.round(t * rate), Math.round((t + d) * rate))
  }
  function peak(t, d) {
    return slice(t,d).reduce((a, b) => Math.max(a, Math.abs(b)), 0)
  }
  function measure(t, target) {
    // Independent frequency estimate from the recorded waveform, after the
    // attack. Resolve the peak to .01 Hz with a Hann window and Goertzel.
    const data = slice(t + .08, .5)
    const win = data.map((x,i) => x * (1 - Math.cos(2 * Math.PI * i / data.length)))
    function power(f) {
      const c = 2 * Math.cos(2 * Math.PI * f / rate)
      let a = 0, b = 0
      for (let i = 0; i < win.length; i++) {
        const s = win[i] + c * a - b
        b = a
        a = s
      }
      return a*a + b*b - c*a*b
    }
    let f0, best = -Infinity
    for (const step of [1,.1,.01]) {
      const centre = f0 ?? target, width = f0 ? 10 : Math.ceil(target * .08)
      for (let i=-width; i<=width; i++) {
        const f = centre + step * i, v = power(f)
        if (v > best) { f0 = f; best = v }
      }
    }
    const harmonics = Array.from({ length:12 }, (_,i) => power(f0 * (i+1)))
    const sum = a => a.reduce((s,x) => s+x,0)
    return { f0, upper:sum(harmonics.slice(2))/sum(harmonics), peak:peak(t,.65),
      rms:Math.sqrt(sum(data.map(x => x*x)) / data.length),
      attack:slice(t,.1).findIndex(x => Math.abs(x) > .002) / rate }
  }
  async function take(events, cut = false) {
    lights = new Set()
    samples.length = busy.length = 0
    await p.play(events)
    if (!p.busy || !samples.length) throw Error('Did not play ' + errors)
    const t = samples[0]
    if (cut) {
      await recorded(t + .15)
      p.stop()
      await recorded(t + 1.45)
    } else {
      await until(() => !p.busy)
      await recorded(ctx.currentTime + .09)
    }
    if (busy.join() !== 'true,false') throw Error('Unexpected status ' + busy)
    return { t, lights:[...lights].sort((a,b) => a-b),
      times:samples.map(s => Math.round((s-t)*1000)) }
  }
  const event = (id,midi,voice,t=0) => ({ id, midi, voice, t, d:.92 })
  const pure = [event(0,57,'pure'), event(30,69,'pure',1.15)]
  const pair = [event(4,69,'neck'), event(5,69,'bridge',1.15)]
  const tones = await take(pure)
  const concert = [measure(tones.t,220), measure(tones.t+1.15,440)]
  const color = await take(pair)
  const plucks = [measure(color.t,440), measure(color.t+1.15,440)]
  // Repeat with the actual scores (including onset spacing and durations)
  // checked independently below. Keep a little air around both plucks.
  const lesson = {}
  for (const word of ['frequency','timbre']) {
    const { t, lights, times } = await take(examples[word])
    lesson[word] = { t, lights, times,
      a:measure(t,word==='frequency'?220:440), b:measure(t+1.52,440) }
  }
  const wav = save ? Array.from(slice(lesson.timbre.t-.04, 2.88)) : null
  const moved = await take([event(2,60,'pure')])
  const middleC = measure(moved.t,262)
  const stopped = await take(pair,true)
  const tail = peak(stopped.t+.32,1.10)
  sound.volume(0)
  await recorded(ctx.currentTime+.2) // allow the desk's 12 ms exponential fade to settle
  const muted = await take([event(0,69,'pure')])
  const mute = peak(muted.t,.85)
  sound.volume(.8)
  await recorded(ctx.currentTime+.2)

  sound.use({id:'guitar', n:6, frets:22, midi:[40,45,50,55,59,64]})
  samples.length = 0
  const chord = [40,43,47,64,67,71].map((m,i) => event(i,m,undefined,i<3?0:1.15))
  const pending = p.play(chord)
  p.stop()
  await pending
  const stale = samples.length
  const registers = await take(chord)
  const levels = [peak(registers.t,.8), peak(registers.t+1.15,.8)]
  lesson.register = await take(examples.register)
  lesson.levels = [peak(lesson.register.t,.8), peak(lesson.register.t+1.52,.8)]
  const one = await take([{...event(7,64), s:5, f:0}])
  const highE = measure(one.t,330)
  fault = 'pitch'
  const detuned = await take([event(30,69,'pure')])
  fault = 'colour'
  const dull = await take([pair[0],pair[1]])
  return { concert, tones, plucks, color, rate, wav, middleC, tail, mute, lesson,
    stale, registers, levels, highE, errors, missed, wrongPitch:measure(detuned.t,440),
    wrongColour:measure(dull.t+1.15,440), tuning:[hz(57),hz(69),hz(60)],
    ink:['pure','neck','bridge'].map(v => Array.from({length:256},(_,i) => waveform(v,i/256))) }
}

function saveWav(path, rate, samples) {
  const b = Buffer.alloc(44 + 2 * samples.length)
  b.write('RIFF')
  b.writeUInt32LE(b.length-8,4)
  b.write('WAVEfmt ',8)
  b.writeUInt32LE(16,16)
  b.writeUInt16LE(1,20)
  b.writeUInt16LE(1,22)
  b.writeUInt32LE(rate,24)
  b.writeUInt32LE(2*rate,28)
  b.writeUInt16LE(2,32)
  b.writeUInt16LE(16,34)
  b.write('data',36)
  b.writeUInt32LE(b.length-44,40)
  samples.forEach((s,i) => b.writeInt16LE(Math.round(32767*s),44+2*i))
  writeFileSync(path,b)
}

async function main() {
  const modules = await require('../tools/engines.cjs').load('model','pitch/music','pitch/studies')
  const { arrange, recording } = modules['pitch/music']
  const it = modules.model.instrument(modules.model.clean({inst:'guitar'}))
  const examples = {}
  for (const word of ['frequency','timbre','register']) {
    examples[word] = recording(arrange(it,word,modules['pitch/studies'].study(word,'C')))
    for (const n of examples[word]) assert.equal([40,45,50,55,59,64][n.s]+n.f,n.midi)
  }
  assert.deepEqual(examples.frequency.map(e => e.midi),[57,69])
  assert.deepEqual(examples.timbre.map(e => e.midi),[69,69])
  assert.deepEqual(examples.register.map(e => e.midi),[40,47,55,52,59,67])
  const browser = await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']})
  try {
    const p = await browser.newPage(), errors = []
    p.on('pageerror',e => errors.push(e.message))
    await p.route('**/listen.html',r => r.fulfill({contentType:'text/html',body:'<script>window.IL={}</script>'}))
    await p.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/listen.html')
    const r = await p.evaluate(listen, {code:recorder,save:!!process.env.WAV,examples})
    const { concert, plucks, middleC, tones, color, highE, registers } = r
    console.log('Concert, neck, bridge, middle C, open E', ...concert, ...plucks, middleC, highE)
    console.log('Register', registers, r.levels, 'stop tail', r.tail, 'mute', r.mute)
    assert.deepEqual([...r.errors,...errors],[])
    assert.equal(r.missed,0)
    assert.equal(r.stale,0)
    assert.ok(r.tail < .00001 && r.mute < .00001)
    assert.deepEqual(tones.times,[0,1150])
    assert.deepEqual(tones.lights,[0,30])
    assert.deepEqual(color.lights,[4,5])
    assert.deepEqual(registers.times,[0,0,0,1150,1150,1150])
    assert.deepEqual(registers.lights,[0,1,2,3,4,5])
    assert.ok(r.levels.every(v => v > .01 && v < 1))
    assert.ok(Math.abs(highE.f0-329.63)<5)
    for (const m of [...concert,...plucks,middleC,highE]) {
      assert.ok(m.peak < 1 && m.rms > .001)
      assert.ok(m.attack >= 0 && m.attack < .06)
    }
    const tuned = (m,f) => assert.ok(Math.abs(m.f0-f)<.1,'wrong frequency')
    tuned(concert[0],220)
    tuned(concert[1],440)
    tuned(middleC,261.625565)
    assert.ok(concert.every(m => m.upper < .001))
    assert.deepEqual(r.tuning.slice(0,2),[220,440])
    assert.ok(Math.abs(r.tuning[2]-261.625565)<.00001)
    plucks.forEach(m => tuned(m,440))
    const contrast = (a,b) => assert.ok(a.upper<.2 && b.upper>.5,'missing bright partials')
    contrast(...plucks)
    assert.ok(Math.abs(20*Math.log10(plucks[0].rms/plucks[1].rms)) < .5)
    const { frequency, timbre, register, levels } = r.lesson
    console.log('Opening scores',r.lesson)
    for (const take of [frequency,timbre]) {
      assert.deepEqual(take.times,[0,1520])
      assert.deepEqual(take.lights,[0,1])
      tuned(take.a,take===frequency ? 220 : 440)
      tuned(take.b,440)
      assert.ok(Math.abs(20*Math.log10(take.a.rms/take.b.rms)) < .5)
    }
    contrast(timbre.a,timbre.b)
    assert.deepEqual(register.times,[0,0,0,1520,1520,1520])
    assert.deepEqual(register.lights,[0,1,2,3,4,5])
    assert.ok(levels.every(v => v > .01 && v < 1))
    for (const [i,x] of r.ink.entries()) {
      // Compare the printed series with the recorded spectrum independently.
      const power = n => x.reduce((s,y,k) => s+y*Math.sin(2*Math.PI*n*k/x.length),0)**2
      const expected = [concert[1],...plucks][i]
      const upper = 1 - (power(1)+power(2))/(x.length/2)**2
      assert.ok(Math.abs(expected.upper - upper)<.001)
      assert.ok(Math.max(...x.map(Math.abs)) < 2.4)
    }
    assert.throws(() => tuned(r.wrongPitch,440), /wrong frequency/)
    assert.throws(() => contrast(plucks[0],r.wrongColour), /missing bright partials/)
    console.log('Caught altered oscillator and duplicate pluck',r.wrongPitch.f0,r.wrongColour.upper)
    if (process.env.WAV) saveWav(process.env.WAV,r.rate,r.wav)
  } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode=1 })
