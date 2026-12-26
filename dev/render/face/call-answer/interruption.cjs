'use strict'
// Use the same CHROME, NAM_INPUTS and PORT as proof.cjs. The second real
// performance enters while the first answer is still being played.
const {chromium} = require('playwright')
const {mkdtempSync, readFileSync, writeFileSync, rmSync} = require('node:fs')
const {join} = require('node:path')
const {tmpdir} = require('node:os')
const assert = require('node:assert/strict')
const {fixtures} = require('./fixtures.cjs')
const {ms, pitches, uniqueRuns} = require('./proof.cjs')

const lead = 4.95, between = 1.66
function interrupt(dir) {
  const [up, down] = fixtures(process.env.NAM_INPUTS, dir, {lead, tail: 16})
  const file = join(dir, 'interrupt.wav'), wav = readFileSync(up.file)
  // Replace silence on the fake input only. Both dry excerpts stay intact.
  const offset = 44 + 2 * Math.round(lead * 48000)
  readFileSync(down.file).copy(wav, offset + 2 * Math.round(between * 48000), offset)
  writeFileSync(file, wav)
  return file
}

async function observe() {
  const c = stage.ex.client
  const trace = window.trace = {tell: [], attacks: [], meters: [], raised: 0, windows: []}
  c.addEventListener('tell', ({detail: m}) => {
    if (['reply', 'withdraw', 'cancelled'].includes(m.k)) trace.tell.push(m)
  })
  c.addEventListener('heard', ({detail}) => trace.attacks.push(...detail.filter(e => e.k === 'attack')))
  c.addEventListener('meter', ({detail: m}) => trace.meters.push({frame: m.frame, lead: m.parts?.lead || 0}))
  function neck() {
    trace.raised = Math.max(trace.raised, stage.scene.notes.filter(n => n.solid).length)
    if (c.playing) requestAnimationFrame(neck)
  }
  neck()
  // Measure the interruption directly at the microphone, independently of
  // when an attack was recognized. Keep just frame numbers and RMS.
  const url = URL.createObjectURL(new Blob([`
    class Probe extends AudioWorkletProcessor {
      constructor() { super(); this.square = this.count = this.last = this.start = 0 }
      process([band, mic]) {
        const x = mic[0]
        if (x) for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > .001) {
          if (currentFrame + i - this.last > 24000) this.start = currentFrame + i
          this.last = currentFrame + i
        }
        for (const side of band) for (const v of side) { this.square += v * v; this.count++ }
        if (this.count >= 9600) {
          this.port.postMessage({start:this.start, last:this.last, rms:Math.sqrt(this.square / this.count)})
          this.square = this.count = 0
        }
        return true
      }
    }
    registerProcessor('interruption-probe', Probe)`], {type:'text/javascript'}))
  await c.ctx.audioWorklet.addModule(url)
  URL.revokeObjectURL(url)
  const sink = new AudioWorkletNode(c.ctx, 'interruption-probe', {numberOfInputs:2, numberOfOutputs:0})
  sink.port.onmessage = e => trace.windows.push(e.data)
  c.out.connect(sink, 0, 0)
  window.tap = () => { c.src.connect(sink, 0, 1) }
}

async function capture(file) {
  const browser = await chromium.launch({executablePath:process.env.CHROME, args:[
    '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
    '--use-file-for-fake-audio-capture=' + file, '--autoplay-policy=no-user-gesture-required'
  ]})
  try {
    const page = await browser.newPage({viewport:{width:3440,height:1440}})
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.goto('http://localhost:' + (process.env.PORT || 41761) + '/stage.html?flat')
    await page.waitForFunction(() => window.stage?.catalogue && stage.words && stage.library)
    await page.evaluate(() => {
      stage.lend('Find', s => ({...s, tonic:'D', scale:'dorian', tempo:92}), 'key')
      stage.goTo('#/practice/call-answer')
    })
    await page.locator('[data-k=you-first]').click()
    await page.waitForFunction(() => stage.ex?.client?.playing, null, {timeout:90000})
    await page.evaluate(observe)
    await page.waitForFunction(lead => {
      const c = stage.ex.client, s = c.segs[0]
      return s && c.ctx.currentTime >= (s.zero + c.off + 128) / 48000 + s.lead + 8 * 60 / s.bpm - lead
    }, lead)
    await page.locator('[data-k=listen]').click()
    await page.waitForFunction(() => stage.ex.client.listening)
    await page.evaluate(() => { tap(); window.stream = stage.ex.client.stream })
    await page.waitForFunction(() => trace.windows.some(w => w.start))
    await page.waitForFunction(() => stage.ex.client.ctx.currentTime * 48000 - trace.windows.find(w => w.start).start > 6 * 48000)
    const data = await page.evaluate(async () => {
      const {client:c, turn, active} = stage.ex
      const row = k => [...document.querySelectorAll('[data-part="' + k + '"] .trade-notes span')].map(x => x.textContent)
      return {...trace, turn, active, rows:['call','you','reply'].map(row), caption:document.querySelector('#caption').innerText.trim(),
        log:await c.ask('log'), late:c.late, tardy:c.tardy, problems:c.problems, offset:c.off + 128,
        continuous:c.playing && c.listening && c.segs.length === 1 && c.stream === stream && c.src.mediaStream === stream}
    })
    await page.locator('#feet [data-k=play]').click()
    await page.waitForFunction(() => !stage.ex.client.playing && !stage.ex.client.listening)
    assert.ok(await page.evaluate(() => stream.getTracks().every(t => t.readyState === 'ended')))
    assert.deepEqual(errors, [])
    return {...data, browser:browser.version()}
  } finally { await browser.close() }
}

function check(d) {
  assert.deepEqual(d.problems, [])
  assert.ok(d.continuous, 'Same stream and band segment throughout')
  const [first, second] = d.log.filter(e => e.k === 'reply')
  const stopped = d.log.filter(e => e.k === 'withdraw')
  const cancellations = d.tell.filter(e => e.k === 'cancelled')
  assert.equal(cancellations.length, 1, 'One acknowledgement from the audio worklet')
  const [cut] = cancellations
  const sent = d.tell.filter(e => e.k === 'reply')
  const offered = sent.filter(e => e.tag === cut.tag).flatMap(e => e.notes)
  const sounded = offered.filter(n => n.f < cut.frame)
  const answer = sent.filter(e => e.tag !== cut.tag).flatMap(e => e.notes)
  const bursts = uniqueRuns(d.windows.map(w => w.start).filter(Boolean))
  assert.equal(bursts.length, 2)
  const back = bursts[1] - d.offset
  const end = d.windows.at(-1).last - d.offset
  const level = (a, z) => Math.max(...d.meters.filter(m => m.frame >= a && m.frame <= z).map(m => m.lead))
  const memory = d.log.filter(e => e.k === 'reply').map(e => e.memory)
  console.log(JSON.stringify({browser:d.browser, memory, first:first?.said, unsaid:stopped[0]?.unsaid,
    posted:pitches(offered), beforeCut:pitches(sounded), relativeToCutMs:offered.map(n => ms(n.f - cut.frame)),
    heard:[first,second].map(e => e?.heard.map(h => h.n)), rows:d.rows, withdrawn:cut.withdrawn, released:cut.released,
    micToCancelMs:ms(cut.frame - back), attackToCancelMs:ms(cut.frame - cut.heard),
    micEndToNextMs:ms(answer[0]?.f - end), late:d.late, tardy:d.tardy}))
  assert.ok(Math.abs(ms(bursts[1] - bursts[0]) - between * 1000) < 50)
  assert.ok(sounded.length && sounded[0].f < back, 'The guitarist entered during an answer')
  assert.ok(cut.frame >= back && cut.frame >= cut.heard)
  assert.ok(d.attacks.some(a => a.f === cut.heard && Math.abs(ms(a.f - back)) < 90))
  assert.equal(stopped.length, 1)
  assert.equal(stopped[0].why, 'you came back in')
  assert.equal(cut.withdrawn, offered.length - sounded.length)
  assert.ok(cut.withdrawn || cut.released, 'An actual note was withdrawn or released')
  assert.equal(first.cut, stopped[0].unsaid > 0)
  // Memory.add increments for each stored phrase. A cut answer must not
  // occupy a slot between the two different player phrases.
  assert.deepEqual(memory, ['m0', 'm1'])
  assert.ok(first.t < stopped[0].t && stopped[0].t < second.t)
  assert.deepEqual(uniqueRuns(first.heard.map(h => h.n)), ['A3','B3','C4'])
  assert.deepEqual(uniqueRuns(second.heard.map(h => h.n)), ['G3','E3','C3'])
  assert.deepEqual(d.turn.call, sounded, 'Only the audible prefix becomes the call')
  assert.deepEqual(d.turn.reply, answer)
  assert.deepEqual(uniqueRuns(pitches(d.turn.you)), [55,52,48])
  const name = n => 'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')[n.m % 12]
  assert.deepEqual(d.rows, [sounded, d.turn.you, answer].map(notes => notes.map(name)))
  assert.ok(d.caption && d.caption === d.turn.text)
  assert.equal(d.raised, 1)
  assert.equal(d.active, null)
  assert.ok(answer.length && answer[0].f > end)
  assert.ok(level(sounded[0].f, cut.frame + 6144) > .001 && level(answer[0].f, Infinity) > .001)
  assert.ok(d.meters.slice(-6).every(m => m.lead < .001), 'The lead leaves space')
  assert.ok(d.windows.slice(-10).every(w => w.rms > .001), 'Band continues under the space')
  assert.ok(!d.tardy.some(([,ch]) => ch === 'lead'))
}

async function main() {
  const dir = mkdtempSync(join(tmpdir(), 'interval-interrupt-'))
  try { check(await capture(interrupt(dir))) }
  finally { rmSync(dir, {recursive:true, force:true}) }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
