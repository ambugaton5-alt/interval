'use strict'
// With stage.html served locally and Playwright installed:
// CHROME=... PORT=41761 NAM_INPUTS=.../nam-wasm/library/inputs node proof.cjs
// Repeat with SHUFFLE=1. Only Chrome's two capture files trade places.
// Same page, tempo, chart, player goes first, fresh browser for every take.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const {mkdtempSync, rmSync} = require('node:fs')
const {join} = require('node:path')
const {tmpdir} = require('node:os')
const {fixtures} = require('./fixtures.cjs')

// A passive tap on the two existing nodes. Measure input end independently
// of pitch detection and the band's actual output even when nobody plays.
async function observe() {
  const c = stage.ex.client
  const data = window.take = {maxRaised: 0, heard: [], log: [], tell: [], meters: [], audio: []}
  function neck() {
    data.maxRaised = Math.max(data.maxRaised, stage.scene.notes.filter(n => n.solid).length)
    if (c.playing) requestAnimationFrame(neck)
  }
  neck()
  c.addEventListener('heard', e => data.heard.push(...e.detail))
  c.addEventListener('log', e => {
    if (['reply','offer'].includes(e.detail.k)) data.log.push(e.detail)
  })
  c.addEventListener('tell', e => {
    if (['reply','withdraw'].includes(e.detail.k)) data.tell.push(e.detail)
  })
  c.addEventListener('meter', ({detail: {frame, parts, late, tardy}}) =>
    data.meters.push({frame, lead: parts?.lead || 0, late, tardy}))
  const url = URL.createObjectURL(new Blob([`
    class Probe extends AudioWorkletProcessor {
      constructor() {
        super()
        this.n = this.sum = this.first = this.last = 0
      }
      process([mic, band]) {
        for (const channel of band) {
          for (let i = 0; i < channel.length; i++) this.sum += channel[i] ** 2
          this.n += channel.length
        }
        const x = mic[0]
        if (x) for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > .001) {
          this.first ||= currentFrame + i
          this.last = currentFrame + i
        }
        if (this.n >= 9600) {
          this.port.postMessage({rms: Math.sqrt(this.sum / this.n), first: this.first, last: this.last, at: currentFrame})
          this.n = this.sum = 0
        }
        return true
      }
    }
    registerProcessor('di-probe', Probe)`], {type: 'text/javascript'}))
  await c.ctx.audioWorklet.addModule(url)
  URL.revokeObjectURL(url)
  const sink = new AudioWorkletNode(c.ctx, 'di-probe', {numberOfInputs: 2, numberOfOutputs: 0})
  sink.port.onmessage = e => data.audio.push(e.data)
  c.out.connect(sink, 0, 1)
  window.connectProbe = () => c.src.connect(sink, 0, 0)
}

async function capture(file, lead) {
  const browser = await chromium.launch({executablePath: process.env.CHROME, args: [
    '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
    '--use-file-for-fake-audio-capture=' + file, '--autoplay-policy=no-user-gesture-required'
  ]})
  try {
    const page = await browser.newPage({viewport: {width: 3440, height: 1440}})
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.addInitScript(() => {
      window.inputs = []
      const open = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
      navigator.mediaDevices.getUserMedia = async options => {
        const stream = await open(options)
        inputs.push(stream)
        return stream
      }
    })
    await page.goto('http://localhost:' + (process.env.PORT || 41761) + '/stage.html?flat')
    await page.waitForFunction(() => window.stage?.catalogue && stage.words && stage.library)
    await page.evaluate(() => {
      stage.lend('Find', st => ({...st, tonic: 'D', scale: 'dorian', tempo: 92}), 'key')
      stage.goTo('#/practice/call-answer')
    })
    await page.locator('[data-k=you-first]').click()
    await page.waitForFunction(() => stage.ex?.client?.playing, null, {timeout: 90000})
    await page.evaluate(observe)
    // Set the same musical entrance on every take. Without a cue, setup
    // time alone can move the hammer-on across a bar line. Wait on the
    // band's own clock, keeping the dry audio and its attacks intact.
    await page.waitForFunction(lead => {
      const c = stage.ex.client, seg = c.segs[0]
      if (!seg || c.off == null) return false
      const start = (seg.zero + c.off) / 48000 + seg.lead
      return c.ctx.currentTime >= start + 8 * 60 / seg.bpm - lead
    }, lead)
    await page.locator('[data-k=listen]').click()
    await page.waitForFunction(() => stage.ex.client.listening)
    await page.evaluate(() => {
      window.connectProbe()
      take.start = stage.ex.client.ctx.currentTime
    })
    await page.waitForFunction(() => stage.ex.client.ctx.currentTime - take.start > 9.8)
    const data = await page.evaluate(() => {
      const {client: c, turn} = stage.ex
      const {you, reply, text, kept, call} = turn
      const caption = document.querySelector('#caption').innerText.trim()
      const row = part => [...document.querySelectorAll('[data-part="' + part + '"] .trade-notes span')]
        .map(el => el.innerText.trim())
      const rings = document.querySelectorAll('.trades .same-note').length
      return {...take, rings, turn: {you, reply, text, kept, call}, caption, you: row('you'), reply: row('reply'), problems: c.problems,
        shared: inputs.length === 1 && inputs[0] === c.stream && c.src.mediaStream === c.stream,
        playing: c.playing, listening: c.listening, sr: c.ctx.sampleRate, off: c.off,
        zero: c.segs[0].zero, lead: c.segs[0].lead, bpm: c.segs[0].bpm, chord: c.segs[0].bars[0].chords[0].sym}
    })
    if (process.env.SHOTS) await page.screenshot({path: join(process.env.SHOTS, require('node:path').basename(file, '.wav') + '.jpg'), quality: 95})
    await page.locator('#feet [data-k=play]').click()
    await page.waitForFunction(() => !stage.ex.client.listening && !stage.ex.client.playing)
    assert.ok(await page.evaluate(() => inputs.every(s => s.getTracks().every(t => t.readyState === 'ended'))))
    return {...data, errors, browser: browser.version()}
  } finally {
    await browser.close()
  }
}

const ms = frames => Math.round(frames / 48)
const pitches = notes => notes.map(n => n.m)
const uniqueRuns = seq => seq.filter((n, i) => n !== seq[i-1])
const name = m => 'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')[m % 12]
const octave = m => name(m) + (Math.floor(m / 12) - 1)
function summarize(d) {
  const {first,last} = d.audio.at(-1)
  // live/worklet.mjs reports currentFrame at block *start*, core.frame
  // at block *end*. Convert mic frames to the same clock as tell.notes.
  const end = last - d.off - 128
  const rms = windows => +Math.sqrt(windows.reduce((a,x) => a+x.rms**2, 0) / windows.length).toFixed(5)
  const heard = d.heard.filter(f => f.k === 'pitch')
  const release = d.heard.findLast(f => f.k === 'release')
  const attacks = uniqueRuns(pitches(heard)).map(m => {
    const note = heard.find(p => p.m === m)
    return d.heard.find(f => f.k === 'attack' && f.id === note.id)?.f
  })
  const notes = d.tell.filter(e => e.k === 'reply').flatMap(e => e.notes)
  const replyAt = notes[0]?.f
  const meter = d.meters.find(m => m.lead > .001)
  const {late, tardy} = d.meters.reduce((p, m) => m.late >= p.late ? m : p)
  return {browser: d.browser, shared: d.shared, bpm: d.bpm, chord: d.chord,
    startFromDownbeatMs: first ? ms(first - d.off - 128 - d.zero) - Math.round(d.lead * 1000) : null,
    inputMs: ms(last - first), heard: pitches(heard), attacksMs: attacks.map(f => ms(f - first + d.off + 128)),
    log: d.log.map(l => ({heard: l.heard?.map(n => n.n), chose: l.chose, how: l.how, said: l.said})),
    reply: pitches(notes), offsetsMs: notes.map(n => ms(n.f - replyAt)),
    text: d.turn.text, kept: d.turn.kept, bandRms: rms(d.audio), finalSecondRms: rms(d.audio.slice(-10)),
    peakLead: +Math.max(...d.meters.map(m => m.lead)).toFixed(5),
    ...(last && notes.length ? {
      micEndToFirstNoteMs: ms(replyAt - end),
      detectorAttackToFirstNoteMs: ms(replyAt - attacks.at(-1)),
      detectorReleaseToFirstNoteMs: ms(replyAt - release?.f),
      micEndToFirstLeadMeterMs: ms(meter?.frame - end)
    } : {}), late, tardy}
}

// Each test sees the same Dm6 vamp. Its last DI note is either C4 or
// C3. A reply should enter nearer that C than the other one. A fixed
// answer cannot satisfy both. Check emitted notes before looking at the
// detected pitches, plan or caption, so a swap fails on the music itself.
function fits(reply, expected, other) {
  const distance = line => Math.abs(reply[0] - line.midi.at(-1))
  return reply.length >= 2 && distance(expected) < distance(other)
}
function check(d, s, expected, other) {
  assert.deepEqual(d.errors, [])
  assert.deepEqual(d.problems, [])
  assert.ok(d.playing && d.listening && d.shared, 'one input, band and Listen still on')
  assert.equal(d.sr, 48000)
  assert.equal(d.bpm, 92)
  assert.equal(d.chord, 'Dm6')
  assert.deepEqual(d.turn.call, [], 'the player went first')
  assert.ok(s.bandRms > .001 && s.finalSecondRms > .001, 'band playing through the rest')
  if (expected.id === 'silence') {
    assert.equal(s.inputMs, 0)
    assert.deepEqual([s.heard, s.log, d.tell, d.turn.you, d.turn.reply], [[], [], [], [], []])
    assert.deepEqual([d.you, d.reply], [[], []])
    assert.equal(s.peakLead, 0)
    assert.equal(d.maxRaised, 0)
    return
  }
  const msg = expected.id + ' answer ' + s.reply + ' should start near ' + expected.midi.at(-1)
  assert.ok(fits(s.reply, expected, other), msg)
  assert.ok(s.peakLead > .001 && s.micEndToFirstNoteMs > 0, 'lead sounds after the DI')
  assert.equal(s.log.length, 1)
  assert.deepEqual(s.log[0].heard, pitches(d.turn.you).map(octave))
  const plan = s.log[0].said.split(' ')
  assert.match(plan.at(-1), /^[DFAB]\d$/, 'the reply lands on Dm6')
  assert.equal(plan[0], octave(s.reply[0]))
  assert.ok(s.reply.length >= plan.length)
  assert.ok(!d.tell.some(t => t.k === 'withdraw'))
  assert.ok(d.tell.every(t => t.notes.every(n => n.ch === 'lead')))
  assert.ok(d.heard.some(f => f.k === 'release'))
  assert.ok(Math.abs(s.inputMs - 1000 * (expected.end - expected.onsets[0])) < 90, 'DI length')
  // The fast hammer's E can be simultaneous with G in one pitch report.
  const got = uniqueRuns(s.heard)
  if (expected.id === 'down' && got.length === 2)
    assert.deepEqual(got, [55,48])
  else assert.deepEqual(got, expected.midi)
  // Compare the onset span with the independently marked waveform.
  const span = 1000 * (expected.onsets.at(-1) - expected.onsets[0])
  assert.ok(Math.abs(s.attacksMs.at(-1) - s.attacksMs[0] - span) < 90, 'DI attack span')
  assert.deepEqual(uniqueRuns(pitches(d.turn.you)), got)
  assert.deepEqual(pitches(d.turn.reply), s.reply)
  assert.deepEqual(d.you, pitches(d.turn.you).map(name))
  assert.deepEqual(d.reply, s.reply.map(name))
  assert.ok(s.text?.trim(), 'a visible reason for the reply')
  assert.equal(d.caption, s.text)
  assert.equal(d.maxRaised, 1)
  assert.equal(d.rings, 2 * s.kept.length)
  for (const {you, reply} of s.kept) assert.equal(d.turn.you[you].m, s.reply[reply])
  assert.ok(!s.tardy.some(([,ch]) => ch === 'lead'), 'late lead')
}

async function main() {
  assert.ok(process.env.NAM_INPUTS, 'Set NAM_INPUTS to nam-wasm/library/inputs')
  const dir = mkdtempSync(join(tmpdir(), 'interval-di-'))
  try {
    const lead = 4.95
    const cases = fixtures(process.env.NAM_INPUTS, dir, {lead})
    const results = []
    for (const [i, expected] of cases.entries()) {
      const input = process.env.SHUFFLE === '1' && i < 2 ? cases[1-i] : expected
      const data = await capture(input.file, lead)
      const report = summarize(data)
      console.log(JSON.stringify({expected: expected.id, input: input.id, ...report}))
      results.push([data, report, expected, cases[1-i]])
    }
    // Test both complete replies against the marked phrases BEFORE
    // checking the input. This must fail even if a single opening pitch
    // could plausibly answer either performance.
    const mean = a => a.reduce((n, m) => n + m, 0) / a.length
    const distance = (notes, call) => Math.abs(mean(notes) - mean(call.midi))
    for (const [,report,expected,other] of results.slice(0, 2)) {
      assert.ok(distance(report.reply, expected) < distance(report.reply, other),
        'reply ' + report.reply + ' misses the register of ' + expected.midi)
    }
    for (const args of results) check(...args)
  } finally {
    rmSync(dir, {recursive: true, force: true})
  }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
