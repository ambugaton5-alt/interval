'use strict'
// Drive the actual selector while the same song is playing, then go back.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME })
  try {
    const page = await browser.newPage({ viewport: {width: 3440, height: 1440} })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.goto('http://localhost:' + (process.env.PORT || 41761) + '/stage.html?flat')
    await page.waitForFunction(() => window.stage?.catalogue && stage.words && stage.library)
    await page.evaluate(() => {
      stage.lend('Find', s => ({ ...s, tonic:'D', scale:'dorian', tempo:92 }), 'key')
      stage.goTo('#/practice/call-answer')
    })
    const lead = page.locator('.trade-tone')
    const wait = (fn, arg) => page.waitForFunction(fn, arg, {timeout:90000})
    await lead.selectOption('CLEAN')
    await page.locator('[data-k=band-first]').click()
    await wait(() => stage.ex.turn.call.length === 3)
    await page.evaluate(() => { window.band = stage.ex.client })
    for (const voice of ['CLEAN','SOLO','EDGE','']) {
      if (voice !== 'CLEAN') await lead.selectOption(voice)
      await wait(v => !stage.ex.busy && (band.song.doc.sound?.lead || '') === v, voice)
      const state = await page.evaluate(() => ({
        tone: stage.ex.tone, same: stage.ex.client === band, bpm: band.song.doc.bpm,
        playing: band.playing, errors: band.problems, chord: band.song.doc.text,
        model: band.song.sheet.ch.lead.rig.model, gain: band.song.sheet.ch.lead.gain
      }))
      assert.equal(state.tone, voice)
      assert.equal(state.bpm, 92)
      assert.ok(state.same && state.playing)
      assert.match(state.chord, /Dm6/)
      assert.deepEqual(state.errors, [])
      assert.equal(state.model, voice === 'SOLO' ? 'volum-slo' : 'riffsmith-clean')
      console.log(voice || 'Song', state.model, state.gain)
      await page.waitForTimeout(800)
    }
    await page.locator('[data-k=band-first]').click()
    await wait(() => !stage.ex.turn.call.length)
    await wait(() => stage.ex.turn.call.length === 3)
    const partner = page.locator('.trade-partner')
    for (const who of ['sax', 'piano', 'ep', 'guitar']) {
      await partner.selectOption(who)
      await wait(id => stage.ex.partner === id && !stage.ex.busy, who)
      assert.equal(await lead.isVisible(), who === 'guitar')
      assert.ok(await page.evaluate(() => stage.ex.client === band && band.playing))
      await page.locator('[data-k=band-first]').click()
      await wait(() => !stage.ex.turn.call.length)
      await wait(() => stage.ex.turn.call.length === 3)
      assert.ok(await page.evaluate(() => stage.ex.turn.call.some(n => n.m % 12 === 11)))
      assert.deepEqual(await page.evaluate(() => band.problems), [])
      console.log(who, 'kept the band and Dorian B')
    }
    assert.equal(await lead.inputValue(), '')
    await page.locator('#feet [data-k=play]').click()
    await wait(() => !band.playing)
    assert.deepEqual(errors, [])
  } finally { await browser.close() }
}
run().catch(e => { console.error(e); process.exitCode = 1 })
