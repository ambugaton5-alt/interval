'use strict'
// From Face, serve.mjs running. node tools/odd-clock.cjs [30] [idle|busy|load|plant]
// Disposable profile, Web Audio only. No microphone or files of recorded sound.
const { chromium } = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')

// Tap the band's final gain in parallel. Batch the actual samples on the
// render thread, preserving absolute frames across main thread stalls.
const recorder = `
  class Capture extends AudioWorkletProcessor {
    process(inputs) {
      const x = inputs[0][0]
      if (!x) return true
      if (!this.part) {
        this.part = new Float32Array(4096)
        this.start = currentFrame
        this.n = 0
      }
      if (this.start + this.n !== currentFrame) {
        this.port.postMessage({ expected: this.start + this.n, actual: currentFrame })
        throw Error('discontinuous recorder')
      }
      this.part.set(x, this.n)
      this.n += x.length
      if (this.n === this.part.length) {
        this.port.postMessage([this.start, this.part], [this.part.buffer])
        this.part = null
      }
      return true
    }
  }
  registerProcessor('capture', Capture)
`

// Learn the accented woodblock and alternating ordinary takes from the
// isolated count-in. Search the *entire* recording by normalized correlation
// before looking at the schedule. First differences suppress guitar bass.
function findClicks(samples, rate) {
  const diff = samples.map((x, i) => i ? x - samples[i - 1] : 0)
  const n = Math.round(.016 * rate), dead = Math.round(.12 * rate)
  const templates = []
  for (let f = 0; f < diff.length - n && templates.length < 3; f++) {
    if (Math.abs(diff[f]) < .012) continue
    templates.push(diff.slice(f, f + n))
    f += Math.round(.15 * rate)
  }
  if (templates.length !== 3) throw Error('no isolated count-in')
  const hits = []
  for (const template of templates) {
    let energy = 0
    for (let j = 0; j < n; j += 4) energy += template[j] ** 2
    for (let f = 0; f < diff.length - n; f++) {
      let xy = 0, xx = 0
      for (let j = 0; j < n; j += 4) {
        const x = diff[f + j]
        xy += x * template[j]
        xx += x * x
      }
      if (xx < energy * .04) continue
      const score = xy / Math.sqrt(energy * xx)
      if (score >= .55) hits.push({ f, score })
    }
  }
  const peaks = []
  for (const h of hits.sort((a, b) => b.score - a.score))
    if (!peaks.some(x => Math.abs(x.f - h.f) < dead)) peaks.push(h)
  return peaks.sort((a, b) => a.f - b.f)
}

async function setup(code) {
  await stage.band.open()
  const t = IntervalBand.transport
  await t.ensure()
  if (t.fallback) throw Error(t.fallbackWhy)
  const c = t.ctx, url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
  await c.audioWorklet.addModule(url)
  URL.revokeObjectURL(url)
  const tap = new AudioWorkletNode(c, 'capture', { numberOfOutputs: 0 })
  tap.port.onmessage = ({ data }) => {
    if (Array.isArray(data)) window.take?.parts.push(data)
    else window.captureError = data
  }
  tap.onprocessorerror = e => { window.captureError ??= e.message || 'capture processor error' }
  t.outputGate.connect(tap)

  // Trace the calls the page actually made. Reading the clock again would
  // sample a different estimate. At a seam the scheduler can be a bar ahead.
  const timestamp = c.getOutputTimestamp.bind(c), now = t.nowFrame.bind(t)
  const position = t.position.bind(t), post = t.post.bind(t)
  let ts, instant, reading
  c.getOutputTimestamp = () => {
    ts = timestamp()
    // In the control only, feed the transport one corrected estimate
    // 25.9 ms behind the preceding pick. Keep the render clock intact.
    const q = stage.rhythm.at
    if (reading && window.take?.plant && !take.corrected && q?.plan.round === 0 && q.beat >= 1) {
      const before = take.frames.get(q.plan)
      take.corrected = true
      ts = { ...ts, contextTime: before.frame / c.sampleRate - .0259 - (performance.now() - ts.performanceTime) / 1000 }
    }
    return ts
  }
  t.nowFrame = () => {
    const frame = now()
    instant = { frame, ts, wall: performance.now(), context: c.currentTime }
    return frame
  }
  t.position = () => {
    reading = true
    const p = position()
    reading = false
    if (window.take && p && p.arr?.hits) {
      const start = p.arr === t.prevArr ? t.prevStart : t.startFrame
      take.frames.set(p.arr, { ...instant, start, sec: p.sec })
    }
    return p
  }
  t.post = (m, ...rest) => {
    if (window.take && m.type === 'events') {
      let omit
      for (const e of m.list) if (e.inst === 'click') {
        take.sent.push({ f: e.f, lead: e.f / c.sampleRate - c.currentTime })
        if (take.plant && take.sent.length === 11) omit = e
      }
      // Omit the fourth woodblock over the strum, retaining its guitar.
      if (omit) m = { ...m, list: m.list.filter(e => e !== omit) }
    }
    return post(m, ...rest)
  }
  return { rate: c.sampleRate, voice: IntervalRhythm.clickVoice() }
}

async function trial(kind) {
  const t = IntervalBand.transport, rate = t.ctx.sampleRate
  const press = k => document.querySelector('[data-k="' + k + '"]').click()
  stage.showIdea('r:odd-metre', { seen: true })
  press('stalone')
  for (let i = 0; i < 12; i++) press('isp+')
  const take = window.take = { parts: [], frames: new WeakMap(), sent: [], plant: kind === 'plant' }
  const load = []
  const rows = [], pressed = performance.now()
  let playing, stall = pressed, stalls = 0, prior
  press('iplay')
  while (playing == null ? performance.now() - pressed < 15000 : performance.now() - playing < 6500) {
    await new Promise(requestAnimationFrame)
    const q = stage.rhythm.at
    if (!q || q === prior || q.plan.counting) continue
    if (playing == null && kind === 'load') {
      // Bound the stress even if the host page stops responding.
      const code = 'const end = performance.now() + 7000; while (performance.now() < end) {}'
      const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
      for (let j = 0; j < 5; j++) load.push(new Worker(url))
      URL.revokeObjectURL(url)
    }
    playing ??= performance.now()
    prior = q
    const pick = document.querySelector('.pick_')
    const x = Number(/translate\(([-\d.]+)/.exec(pick?.getAttribute('transform'))?.[1])
    const r = stage.ex.room(stage.M.idea)
    const stamp = take.frames.get(q.plan)
    rows.push({ round: q.plan.round, beat: q.beat, x, visible: pick?.style.opacity === '1',
      off: Math.abs(x - r.x(q.beat / r.M.beats)), ...stamp })
    if (['busy', 'load'].includes(kind) && performance.now() - stall > 300) {
      stall = performance.now()
      while (performance.now() - stall < 90) {} // work on the UI thread only
      stalls++
    }
  }
  if (!playing || t.fallback || window.captureError) throw Error(JSON.stringify({
    playing, status: stage.band.status(), why: stage.band.reason(), fallback: t.fallback,
    capture: window.captureError, sent: take.sent.length, blocks: take.parts.length, rows: rows.length
  }))
  for (const worker of load) worker.terminate()
  // The scheduler can already have posted the next sounding pass.
  // Count only events due before Stop, including the two empty bars.
  const stop = t.ctx.currentTime * rate
  press('iplay')
  await new Promise(r => setTimeout(r, 120))
  window.take = null
  const zero = take.parts[0][0], pcm = new Float32Array(4096 * take.parts.length)
  for (const [i, [f, a]] of take.parts.entries()) {
    if (f !== zero + i * a.length) throw Error('missing samples')
    pcm.set(a, f - zero)
  }
  // Transfer PCM as bytes. Serializing half a million floats delays the next trial.
  const bytes = new Uint8Array(pcm.buffer), slices = []
  for (let i = 0; i < bytes.length; i += 32768) slices.push(String.fromCharCode(...bytes.subarray(i, i + 32768)))
  return { zero, rate, data: btoa(slices.join('')), sent: take.sent.filter(e => e.f < stop), stalls, rows }
}

function inspect({ zero, rate, data, sent, rows, stalls }, kind) {
  const bytes = Buffer.from(data, 'base64')
  const pcm = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4)
  const hits = findClicks(pcm, rate).map(h => ({ ...h, f: zero + h.f }))
  const ms = frames => frames * 1000 / rate
  const missing = [], offsets = []
  for (const [i, e] of sent.entries()) {
    const h = hits.find(h => Math.abs(ms(h.f - e.f)) < 12)
    if (!h) missing.push(i + 1)
    else offsets.push(ms(h.f - e.f))
  }
  const jumps = []
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i]
    if (a.round === b.round && b.beat < a.beat - .02) jumps.push({
      round: b.round, backwardsMs: (a.beat - b.beat) * 250,
      visible: b.visible && a.visible, pickPx: b.x - a.x, clockMs: ms(b.frame - a.frame),
      contextMs: (b.context - a.context) * 1000,
      timestampMs: (b.ts.contextTime - a.ts.contextTime) * 1000,
      wallMs: b.wall - a.wall, timestampWallMs: b.ts.performanceTime - a.ts.performanceTime
    })
  }
  const maxPick = Math.max(...rows.map(r => r.off))
  const maxClockMs = Math.max(...rows.map(r => Math.abs(ms(r.frame - r.start) - r.beat * 250)))
  const maxGridMs = Math.max(...sent.map((e, i) => Math.abs(ms(e.f - sent[0].f) - i * 250)))
  const maxEstimateMs = Math.max(...rows.map(r =>
    Math.abs(ms(r.frame) - (r.ts.contextTime * 1000 + r.wall - r.ts.performanceTime))))
  const result = { kind, frames: rows.length, stalls, sent: sent.length, detected: hits.length,
    missing, minLeadMs: Math.min(...sent.map(e => e.lead * 1000)), maxGridMs,
    minLagMs: Math.min(...offsets), maxLagMs: Math.max(...offsets),
    maxPick, maxClockMs, maxEstimateMs, jumps }
  console.log(JSON.stringify(result, (_, v) => typeof v === 'number' ? +v.toFixed(4) : v))
  assert.equal(sent.length, 21, '7 count-in + 14 with guitar, then silence')
  assert.ok(maxGridMs < .1, '120 bpm in 7/8')
  assert.deepEqual(missing, kind === 'plant' ? [11] : [])
  if (kind === 'plant') assert.ok(jumps.some(j => j.visible && Math.abs(j.backwardsMs - 25.9) < 1),
    'planted timestamp correction')
  assert.equal(hits.length, sent.length - missing.length, 'additional clicks')
  assert.ok(rows.length > 20 && maxPick < 60 && maxClockMs < .01, 'pick and supplied clock')
  assert.ok(rows.some(r => r.round === 0 && r.visible) && rows.some(r => r.round === 2 && !r.visible))
  return result
}

async function main() {
  const count = +(process.argv[2] || 30), mode = process.argv[3]
  assert.ok(Number.isInteger(count) && count > 0 && count <= 30)
  assert.ok(!mode || ['idle', 'busy', 'load', 'plant'].includes(mode))
  const b = await chromium.launch({ args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
  try {
    const p = await b.newPage({ viewport: { width: 1720, height: 900 } })
    const errors = []
    p.on('pageerror', e => errors.push(e.message))
    await p.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat')
    await p.waitForFunction(() => window.stage?.library && stage.catalogue && stage.words)
    console.log(await p.evaluate(setup, recorder))
    const results = []
    for (let i = 0; i < count; i++) {
      const kind = mode || (i < count / 2 ? 'idle' : 'busy')
      results.push(inspect(await p.evaluate(trial, kind), kind))
      if (mode !== 'plant' && results.at(-1).jumps.length) break
    }
    assert.deepEqual(errors, [])
    const jumps = results.flatMap(r => r.jumps)
    console.log(results.length, 'runs,', results.reduce((s, r) => s + r.detected, 0), 'clicks,',
      jumps.length, 'clock reversals,', jumps.filter(x => x.visible).length, 'with pick visible')
  } finally { await b.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
