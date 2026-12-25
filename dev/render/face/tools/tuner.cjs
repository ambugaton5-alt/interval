'use strict'
// Run serve.mjs first. The microphone is a local oscillator. No input device or saved profile.
const {chromium} = require(process.env.PW || 'playwright')
const assert = require('node:assert/strict')
const path = require('node:path')

;(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required']})
  try {
    const page = await browser.newPage({viewport: process.env.WIDE ? {width: 3440, height: 1440} : {width: 1720, height: 900}})
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(`http://127.0.0.1:${process.env.PORT || 41760}/stage.html?flat&mute${process.env.NIGHT ? '' : '&day'}`)
    await page.waitForFunction(() => document.body.dataset.ready && window.stage?.library)
    await page.evaluate(() => {
      // Put the source on the worklet clock. Bridging two software audio
      // devices can insert gaps and turn one steady note into two attacks.
      const stream = new MediaStream()
      navigator.mediaDevices.getUserMedia = async () => stream
      navigator.mediaDevices.enumerateDevices = async () => []
      AudioContext.prototype.createMediaStreamSource = function(input) {
        if (input !== stream) throw Error('Unexpected input')
        const source = this.createOscillator(), gain = this.createGain()
        gain.gain.value = 0
        source.connect(gain)
        source.start()
        window.playHz = hz => {
          source.frequency.value = hz || 110
          gain.gain.value = hz ? .25 : 0
        }
        return gain
      }
      stage.open({id: 'tuner'})
      window.dial = () => [
        document.querySelector('.tell').innerText,
        document.querySelector('.reads .num').innerText,
        document.querySelector('.peg.now')?.dataset.k || '',
        !!document.querySelector('.gauge .live'),
        !!document.querySelector('.peg.done')
      ]
    })
    await page.locator('[data-k="tune"]').click()
    await page.waitForFunction(() => document.querySelector('[data-k="tune"]').innerText === 'Stop listening')
    let top
    const check = async (name, expected) => {
      // Sample all fields in one frame, before a wide screenshot can cross the settle boundary.
      const {actual, big, pos} = await page.evaluate(() => ({
        actual: dial(), big: document.querySelector('.reads .big').innerText,
        pos: document.querySelector('[data-k="tune"]').getBoundingClientRect().top
      }))
      console.log(name, JSON.stringify(actual))
      if (process.argv[2]) await page.locator('#panel').screenshot({path: path.join(process.argv[2], name + '.png')})
      assert.deepEqual(actual, expected)
      assert.equal(big.trim(), {peg0: 'E', peg1: 'A', peg2: 'D'}[expected[2]] || '')
      if (top == null) top = pos
      assert.ok(Math.abs(pos - top) < 1, 'controls move when the note appears')
    }
    const play = hz => page.evaluate(hz => playHz(hz), hz)
    const quiet = ['', '', '', false, false]
    await play(110)
    await page.waitForTimeout(230)
    await check('attack', quiet)
    await page.waitForTimeout(530)
    await check('A', ['In tune.', '', 'peg1', true, true])
    await play(0)
    await page.waitForTimeout(550)
    await check('release', quiet)
    await page.evaluate(() => stage.open({id: 'tuner'}))
    await page.waitForTimeout(2850)
    await check('redraw', quiet)
    await play(110 * 2 ** (18 / 1200))
    await page.waitForTimeout(800)
    await check('sharp', ['Loosen past it, then climb back.', '+18', 'peg1', true, false])
    await play(110 * 2 ** (-18 / 1200))
    await page.waitForTimeout(800)
    await check('flat', ['Tighten: it is low.', '−18', 'peg1', true, false])
    await play(164.81378)
    await page.waitForTimeout(830)
    await check('harmonic', ['String 6 harmonic. In tune.', '', 'peg0', true, true])

    // E3 is also a whole step above open D. Choose D on the actual panel.
    const release = async () => {
      await play(0)
      await page.waitForTimeout(550)
      assert.deepEqual(await page.evaluate(() => dial()), quiet)
    }
    await release()
    await page.locator('[data-k="peg2"]').click()
    await page.waitForTimeout(4500) // the reference string sounds for four seconds
    await play(164.81378)
    await page.waitForTimeout(830)
    await check('manual', ['String 4, D: a whole step sharp, loosen.', '+200', 'peg2', true, false])
    await release()
    await play(164.81378)
    await page.waitForTimeout(830)
    await check('automatic', ['String 6 harmonic. In tune.', '', 'peg0', true, true])
    await page.locator('[data-k="tune"]').click()
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})().catch(e => { console.error(e); process.exitCode = 1 })
