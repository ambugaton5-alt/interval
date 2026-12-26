'use strict'
// Optional proof.cjs capture. Only use with the pinned fake microphone files.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {basename, dirname, join, resolve} = require('node:path')
const exclusive = {flag: 'wx', mode: 0o600}

function destination(name) {
  if (!name) return
  const path = resolve(name)
  const parent = fs.realpathSync(dirname(path))
  for (let p = parent; ; p = dirname(p)) {
    // A linked worktree has a .git file. An empty directory is no repository.
    const marker = join(p, '.git')
    const git = fs.lstatSync(marker, {throwIfNoEntry: false})
    if ((git && (!git.isDirectory() || fs.readdirSync(marker).length)) ||
        (fs.existsSync(join(p, 'HEAD')) && fs.existsSync(join(p, 'objects'))))
      throw Error('Choose a TAKES_DIR outside Git.')
    if (p === dirname(p)) break
  }
  const dir = join(parent, basename(path))
  const library = resolve(process.env.NAM_INPUTS, '..')
  const license = fs.readFileSync([join(library, 'LICENSE'), resolve(library, '../LICENSE')].find(fs.existsSync))
  assert.match(license.toString(), /MIT License[\s\S]*TONE3000/i)
  fs.mkdirSync(dir, {mode: 0o700})
  fs.writeFileSync(join(dir, 'TONE3000-license.txt'), license, exclusive)
  return dir
}

// The requested call uses the neck's recorded strings on a separate master.
// Observe the actual destination connections before the page opens its clock.
function masters() {
  window.masters = new Set()
  const connect = AudioNode.prototype.connect
  AudioNode.prototype.connect = function (to, ...args) {
    const result = connect.call(this, to, ...args)
    if (to === this.context.destination) window.masters.add(this)
    return result
  }
}

// Runs in the page before Play. All taps share the same process() window.
// No monitoring path from the guitar to the speakers.
async function arm() {
  const client = stage.ex.client
  const {ctx, out} = client
  const url = URL.createObjectURL(new Blob([`
    class Take extends AudioWorkletProcessor {
      constructor() {
        super()
        this.port.onmessage = () => { this.finish = true }
        this.block = new Float32Array(3 * 8192)
        this.used = 0
      }
      process([band, mic, neck]) {
        if (!this.used) this.start = currentFrame
        const left = band[0], right = band[1] || left
        for (let i = 0; i < 128; i++) {
          const l = neck[0]?.[i] || 0, r = (neck[1] || neck[0])?.[i] || 0
          if (Math.abs(l) > .001) this.neck ||= currentFrame + i
          this.block[this.used++] = (left ? left[i] : 0) + l
          this.block[this.used++] = (right ? right[i] : 0) + r
          this.block[this.used++] = mic[0] ? mic[0][i] : 0
        }
        if (this.used === this.block.length || this.finish) {
          const {block, used, start, finish} = this
          this.port.postMessage({block, used, start, finish, neck: this.neck}, [block.buffer])
          if (finish) return false
          this.block = new Float32Array(3 * 8192)
          this.used = 0
        }
        return true
      }
    }
    registerProcessor('trade-take', Take)`], {type: 'text/javascript'}))
  try { await ctx.audioWorklet.addModule(url) } finally { URL.revokeObjectURL(url) }
  const node = new AudioWorkletNode(ctx, 'trade-take', {numberOfInputs: 3, numberOfOutputs: 0})
  const packets = []
  const done = new Promise((ok, fail) => {
    node.onprocessorerror = () => fail(Error('The recorder stopped unexpectedly'))
    node.port.onmessage = ({data}) => {
      packets.push(data)
      if (data.finish) ok()
    }
  })
  out.connect(node, 0, 0)
  for (const source of window.masters || [])
    if (source !== out && source.context === ctx) source.connect(node, 0, 2)
  window.tapMic = () => { client.src.connect(node, 0, 1) }
  window.finishTake = async from => {
    node.port.postMessage('finish')
    let timer
    try {
      await Promise.race([done, new Promise((_, fail) => {
        timer = setTimeout(() => fail(Error('The recorder did not finish')), 5000)
      })])
    } finally { clearTimeout(timer) }
    out.disconnect(node)
    let frame = packets[0].start, first = 0, last = 0
    if (from < frame) throw Error('Recorder missed the beginning')
    const chunks = []
    for (const {start, used, block} of packets) {
      if (start !== frame) throw Error('Audio discontinuity')
      const bytes = new Uint8Array(used * 2)
      let at = 0
      for (let i = 0; i < used; i += 3, frame++) {
        const mic = block[i + 2]
        if (Math.abs(mic) > .001) { first ||= frame; last = frame }
        if (frame < from) continue
        for (let ch = 0; ch < 2; ch++) {
          const pcm = Math.round((block[i + ch] + 4 * mic) * 8388608)
          if (!Number.isFinite(pcm) || pcm < -8388608 || pcm > 8388607) throw Error('Invalid or clipped take')
          bytes[at++] = pcm
          bytes[at++] = pcm >> 8
          bytes[at++] = pcm >> 16
        }
      }
      if (at) chunks.push(btoa(String.fromCharCode(...bytes.subarray(0, at))))
    }
    return {chunks, first, last, frames: frame - from, neck: packets.at(-1).neck}
  }
}

async function save(page, dir, id, data) {
  assert.ok(['up', 'down', 'silence', 'conversation', 'development'].includes(id) && data.shared && data.sr === 48000)
  // The band reports block end and Chrome reports block start, as in proof.cjs.
  const from = Math.round(data.zero + data.off + 128 + data.lead * 48000) - 4800
  const {chunks, first, last, frames, neck} = await page.evaluate(f => window.finishTake(f), from)
  const probe = data.audio.at(-1)
  assert.deepEqual([first, last], [probe.first, probe.last], 'DI matches the independent probe')
  if (data.more) {
    const firstCall = data.more[0].t * 48000
    assert.ok(neck >= firstCall - 1 && neck < firstCall + 4800, 'the requested call sounds in the take')
  }
  const pcm = Buffer.concat(chunks.map(c => Buffer.from(c, 'base64')))
  assert.ok(frames > 4800 && pcm.length === frames * 6)
  const header = Buffer.alloc(44)
  header.write('RIFF')
  header.writeUInt32LE(36 + pcm.length, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(2, 22)
  header.writeUInt32LE(48000, 24)
  header.writeUInt32LE(48000 * 6, 28)
  header.writeUInt16LE(6, 32)
  header.writeUInt16LE(24, 34)
  header.write('data', 36)
  header.writeUInt32LE(pcm.length, 40)
  fs.writeFileSync(join(dir, id + '.wav'), Buffer.concat([header, pcm]), exclusive)
  // Optional input to long-jam.mjs. The fake DI only, outside the tree.
  if (id === 'up' || id === 'down')
    fs.writeFileSync(join(dir, id + '.json'), JSON.stringify({sr: data.sr, heard: data.heard}), exclusive)
}

module.exports = {masters, arm, save, destination}
