import { BANKS, SR, index, choose } from '../../../../src/ensemble/dsp/bank.mjs'
import { balance } from './texture.js'

// Decode one part at a time. Keep only the last requested instrument handy
// between visits. A failed download should be retryable on the next press.
let recent
export function recordings(client, instrument) {
  const spec = BANKS[instrument]
  const file = (client.small && spec.small || spec).file
  if (recent?.file === file) return recent.promise
  const promise = load(client, file).catch(e => {
    if (recent?.promise === promise) recent = null
    throw e
  })
  recent = { file, promise }
  return promise
}

async function load(client, file) {
  const meta = await client.get(file + '.json')
  const decoder = new OfflineAudioContext(1, 1, SR)
  let worker
  const parts = [], zones = []
  try {
    for (const [part, item] of meta.parts.entries()) {
      const path = typeof item === 'string' ? item : item.file
      const bytes = await client.get(file.slice(0, file.lastIndexOf('/') + 1) + path, 'bytes')
      const pcm = await decoder.decodeAudioData(bytes)
      const left = pcm.getChannelData(0).slice()
      const right = meta.channels === 2 && pcm.numberOfChannels === 2 && pcm.getChannelData(1).slice()
      const b = await new Promise((resolve, reject) => {
        worker ??= new Worker(new URL('./pack.js', import.meta.url), { type: 'module' })
        worker.onmessage = e => resolve(e.data)
        worker.onerror = worker.onmessageerror = () => reject(Error('Cannot prepare the recordings'))
        worker.postMessage({ meta, part, left, right }, right ? [left.buffer, right.buffer] : [left.buffer])
      })
      parts.push(b)
      for (const zone of b.zones) zones.push({ ...zone, part })
    }
  } finally { worker?.terminate() }
  if (!zones.length) throw Error('No recordings loaded')
  return { zones, parts }
}

function curve(param, t, points) {
  if (!points?.length) return
  param.setValueAtTime(points[0][1], t)
  for (const [after, value] of points) param.linearRampToValueAtTime(value, t + after)
}

// The page plays only the chosen partner’s line. Go through the band’s
// volume control on its own clock. Never monitor the microphone.
export function sampler(client, instrument, recordings, fader = 0, style) {
  const { ctx } = client
  const bank = index({ zones: recordings.zones })
  const live = new Set(), cache = new Map(), takes = new Map()
  const sax = instrument === 'sax'
  const out = ctx.createGain(), highPass = ctx.createBiquadFilter()
  highPass.type = 'highpass'
  highPass.frequency.value = sax ? 104 : 88
  highPass.Q.value = .65
  highPass.connect(out)
  out.gain.value = 10 ** ((fader + balance(instrument, style)) / 20)
  out.connect(client.out)
  if (client.room?.length) {
    const room = ctx.createConvolver(), wet = ctx.createGain()
    const ir = ctx.createBuffer(4, client.room[0].length, SR)
    client.room.forEach((data, i) => ir.copyToChannel(data, i))
    room.buffer = ir
    wet.gain.value = sax ? .24 : .16
    highPass.connect(room).connect(wet).connect(out)
  }
  function recording(z) {
    if (cache.has(z)) return cache.get(z)
    const b = recordings.parts[z.part]
    const buffer = ctx.createBuffer(b.R ? 2 : 1, z.len, SR)
    for (let k = 0; k < buffer.numberOfChannels; k++) {
      const input = k ? b.R : b.L, output = buffer.getChannelData(k)
      for (let i = 0; i < z.len; i++) output[i] = input[z.off + i] * z.q
    }
    if (cache.size >= 16) cache.delete(cache.keys().next().value)
    cache.set(z, buffer)
    return buffer
  }

  function release(voice, at, duration) {
    if (at >= voice.end) return
    voice.cut = true
    const { source, gate } = voice
    if (at <= voice.start) {
      source.stop(at)
      voice.end = at
      return
    }
    const end = Math.min(voice.end, at + duration)
    gate.gain.cancelAndHoldAtTime(at)
    gate.gain.linearRampToValueAtTime(0, end)
    source.stop(end)
    voice.end = end
  }

  function play(n, tag) {
    // Alternate within each dynamic. A loud tongue between two soft ones
    // must not bring back the same soft take twice in a row.
    const key = String(n.m), layer = key + (n.v < .56 ? ' soft' : ' strong')
    if (sax) bank.rr.set(key, takes.get(layer) || 0)
    const z = choose(bank, key, sax ? (n.v < .56 ? .4 : .8) : n.v)
    if (sax) takes.set(layer, bank.rr.get(key))
    if (!z) throw Error('Missing ' + instrument + ' pitch ' + n.m)
    const source = ctx.createBufferSource(), volume = ctx.createGain(), gate = ctx.createGain()
    source.buffer = recording(z)
    const t = Math.max(n.t, ctx.currentTime + .003)
    const offset = n.skip || 0
    const rate = 2 ** ((n.m - z.root + (z.tune || 0) / 100) / 12)
    const end = t + Math.min((source.buffer.duration - offset) / rate, n.length + n.release)
    for (const voice of live) {
      if (!sax) {
        if (voice.m === n.m) release(voice, Math.max(ctx.currentTime, t - .018), .016)
        continue
      }
      // Live packets may arrive one note at a time. If a connected
      // fingering arrives before the scheduled release, carry the air
      // across the join. Never bring back a voice that already let go.
      if (offset && voice.tag === tag && !voice.cut && voice.hold > ctx.currentTime &&
          t > voice.hold && t - voice.hold <= .1) {
        voice.gate.gain.cancelScheduledValues(voice.hold)
        voice.gate.gain.setValueAtTime(1, t)
        voice.end = t + .022
      }
      release(voice, t, offset ? .022 : .009)
    }
    const level = { sax: .089, piano: .115, ep: .097 }[instrument] * n.v ** 1.15 / z.rms
    const expression = ctx.createGain()
    volume.gain.value = level
    source.playbackRate.value = rate
    curve(source.detune, t, n.detune)
    curve(expression.gain, t, n.gain)
    gate.gain.setValueAtTime(0, t)
    gate.gain.linearRampToValueAtTime(1, t + (n.attack || .0005))
    gate.gain.setValueAtTime(1, end - n.release)
    gate.gain.exponentialRampToValueAtTime(.002, end)
    source.connect(volume).connect(expression).connect(gate).connect(highPass)
    const voice = { source, gate, tag, m: n.m, start: t, hold: end - n.release, end }
    live.add(voice)
    source.onended = () => live.delete(voice)
    source.start(t, offset)
    source.stop(end)
    return t
  }
  function cancel(tag) {
    for (const voice of live) if (tag == null || tag === voice.tag)
      release(voice, ctx.currentTime, .028)
  }
  function close() {
    cancel()
    const now = ctx.currentTime
    out.gain.setTargetAtTime(0, now, .009)
    setTimeout(() => { out.disconnect(); highPass.disconnect() }, 120)
  }
  return { out, play, cancel, close }
}
