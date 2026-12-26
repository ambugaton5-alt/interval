'use strict'
// With serve.mjs running, node distance/hear.test.cjs. Observe the
// original sample player on a disposable page, including its actual
// source starts. chord/listen.test.cjs checks the final audio signal.
const { chromium } = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')
const trace = `
import * as sound from './sound.js?original'
export * from './sound.js?original'
const sources = new WeakMap(), start = AudioBufferSourceNode.prototype.start
const samples = new Map()
AudioBufferSourceNode.prototype.start = function (when, ...args) {
  sources.set(this, when)
  return start.call(this, when, ...args)
}
export async function play(key,s,f,midi,...args) {
  // Plant the error in the real call, leaving the picture untouched.
  if (window.offKey && midi === 68) midi++
  const v = await sound.play(key,s,f,midi,...args)
  if (!samples.has(v.b.buffer)) samples.set(v.b.buffer, samples.size + 1)
  if (window.picks && key >= 480) picks.push({
    s:v.s, f:v.f, midi:v.midi, at:sources.get(v.b), planned:v.t,
    sample:v.b.buffer.duration > 0 && samples.get(v.b.buffer), rate:v.b.playbackRate.value
  })
  return v
}`
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&mute'
const standard = [40,45,50,55,59,64]
const move = (p,name) => p.locator('#idea [data-move="'+name+'"]')
const button = (p,name) => p.locator('#idea .leaf').getByRole('button',{name,exact:true})

async function open(p,w) {
  await p.evaluate(w => stage.open({id:'word',w}),w)
  assert.deepEqual(await p.evaluate(()=>[stage.ex.id,stage.ex.o.term]),['distance',w])
}
async function capture(p,act,count) {
  await p.evaluate(()=>{ window.picks=[] })
  await act()
  await p.waitForFunction(n=>picks.length>=n,count,{timeout:15000})
  const {notes,print} = await p.evaluate(()=>({
    notes:picks, print:stage.board.cur.scene.loose.map(n=>n.label)
  }))
  assert.equal(notes.length,count)
  assert.ok(notes.every(n=>n.sample && n.rate>0 && n.at===n.planned && Number.isFinite(n.at)))
  return { notes, print }
}
function check(take,pitches,times) {
  const {notes} = take
  assert.deepEqual(notes.map(n=>n.midi),pitches,'sounding pitches')
  assert.deepEqual(notes.map(n=>standard[n.s]+n.f),pitches,'recorded strings and frets')
  if (times) assert.deepEqual(notes.map(n=>Math.round(1000*(n.at-notes[0].at))),times,'attack times')
}
async function main() {
  const browser = await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']})
  try {
    const p = await browser.newPage({viewport:{width:1720,height:900},reducedMotion:'reduce'})
    const errors=[]
    p.on('pageerror', e=>errors.push(e.message))
    await p.route('**/sound.js',r=>r.fulfill({contentType:'text/javascript',body:trace}))
    await p.goto(url)
    await p.waitForFunction(()=>window.stage?.library && stage.catalogue && stage.words)

    await open(p,'melodic-interval')
    const ask=await capture(p,()=>move(p,'hear').click(),4)
    check(ask,[60,62,60,62],[0,1420,2840,2840])
    assert.deepEqual(ask.print,['C','?'])
    await move(p,'show').click()
    const both=await capture(p,()=>button(p,'Together').click(),2)
    check(both,[60,62],[0,0])
    assert.deepEqual(both.print,['C','D'])
    console.log('C then D then both before reveal, both together after reveal passed')

    await open(p,'interval-quality')
    await move(p,'show').click()
    const sharp=await capture(p,()=>move(p,'hear').click(),2)
    const flat=await capture(p,()=>button(p,'A♭').click(),2)
    assert.deepEqual(sharp.print,['C','G♯'])
    assert.deepEqual(flat.print,['C','A♭'])
    const fretsAndSound=t=>t.notes.map(n=>[n.s,n.f,n.sample,n.rate])
    assert.deepEqual(fretsAndSound(sharp),fretsAndSound(flat))
    for (const t of [sharp,flat]) check(t,[60,68],[0,1420])
    console.log('C to G♯ and C to A♭ on the same samples and frets passed')

    const center=async i=>{
      const r=await p.locator('#pic [data-index="'+i+'"]').boundingBox()
      return [r.x+r.width/2,r.y+r.height/2]
    }
    const a=await center(8), b=await center(9)
    await p.mouse.move(...a)
    try {
      const start=await capture(p,()=>p.mouse.down(),1)
      check(start,[68])
      const end=await capture(p,()=>p.mouse.move(...b),1)
      check(end,[69])
      assert.deepEqual(end.print,['C','A'])
    } finally { await p.mouse.up() }
    console.log('Drag sounded MIDI 68 then 69 before pointer release')

    await open(p,'compound-interval')
    await move(p,'show').click()
    const tenth=await capture(p,()=>move(p,'hear').click(),2)
    check(tenth,[48,64],[0,1420])
    const inverted=await capture(p,()=>button(p,'Turn over').click(),2)
    check(inverted,[64,72],[0,1420])
    const back=await capture(p,()=>button(p,'Turn back').click(),2)
    check(back,[48,64],[0,1420])
    console.log('Major tenth C3–E4, minor sixth E4–C5 and back passed')

    await open(p,'interval-quality')
    await move(p,'show').click()
    await p.evaluate(()=>{window.offKey=true})
    const wrong=await capture(p,()=>button(p,'A♭').click(),2)
    assert.deepEqual(wrong.print,['C','A♭'])
    assert.throws(()=>check(wrong,[60,68],[0,1420]),{code:'ERR_ASSERTION',message:/sounding pitches/})
    assert.deepEqual(errors,[])
    console.log('Planted one-fret error caught despite correct print')
  } finally { await browser.close() }
}
main().catch(e=>{console.error(e); process.exitCode=1})
