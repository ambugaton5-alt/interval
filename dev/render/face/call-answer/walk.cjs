'use strict'
// Serve with node dev/render/face/serve.mjs 41761. Uses a fresh profile
// without a microphone grant. The separate proof supplies an actual DI.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

async function walk() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME })
  try {
    const errors = []
    const p = await browser.newPage({ viewport: { width: 3440, height: 1440 }, permissions: [] })
    p.on('pageerror', e => errors.push(e.message))
    const url = 'http://localhost:' + (process.env.PORT || 41761) + '/stage.html?flat'
    const button = k => p.locator('[data-k="' + k + '"]:visible').first()
    const click = k => button(k).click()
    const wait = f => p.waitForFunction(f, null, { timeout: 90000 })
    await p.goto(url + '#/practice/call-answer')
    await wait(() => window.stage?.ex?.id === 'call-answer')
    assert.equal(await p.evaluate(() => stage.ex.playing), false)
    await click('end')
    const checked = await p.evaluate(async () => {
      const { backing } = await import('/dev/render/face/call-answer/music.js')
      const { Song } = await import('/dev/src/ensemble/song.mjs')
      for (const track of stage.list) {
        const form = stage.band.build(track)
        const { doc } = backing(stage.state, form)
        if (!new Song(doc).chart.bars.length) throw Error('No backing for ' + track.id)
      }
      return stage.list.length
    })
    assert.ok(checked >= 96)
    console.log(checked, 'song charts and the old address')
    const song = await p.evaluate(() => {
      window.saved = stage.whole()
      window.raised = 0
      function check() {
        raised = Math.max(raised, stage.scene.notes.filter(n => n.solid).length)
        if (stage.ex?.id === 'call-answer') requestAnimationFrame(check)
      }
      window.startCheck = check
      return stage.song.id
    })
    await click('trade')
    await p.evaluate(() => startCheck())
    await wait(() => stage.ex.turn.call.length === 3)
    await p.waitForTimeout(2600)
    const first = await p.evaluate(() => {
      const { client, turn } = stage.ex
      return { raised, held: stage.scene.notes.some(n => n.solid), you: turn.you.length,
        reply: turn.reply.length, listening: client.listening, band: client.playing,
        song: client.song.doc.title, want: saved.title, late: client.late }
    })
    console.log('Unplugged', first)
    assert.equal(first.song, first.want)
    assert.equal(first.raised, 1)
    assert.ok(first.band && !first.held && !first.listening && !first.you && !first.reply)
    await click('fast')
    await wait(() => stage.ex.client.song.doc.bpm === stage.state.tempo && stage.state.tempo !== saved.tempo)
    await p.evaluate(() => stage.change({ volume: .45 }))
    await wait(() => Math.abs(stage.ex.client.out.gain.value - .45) < .01)
    await click('listen')
    await wait(() => !stage.ex.listening && /microphone/i.test(stage.scene.caption))
    assert.equal(await p.evaluate(() => stage.ex.client.playing), true)
    await click('end')
    assert.ok(await p.evaluate(id => !stage.ex && stage.song.id === id && stage.whole() === saved, song))
    await p.evaluate(() => stage.showIdea('ruler', { tonic: 'D', scale: 'dorian' }))
    await click('idea-trade')
    await wait(() => stage.ex.turn.call.length === 3)
    await p.waitForTimeout(1400)
    assert.ok(await p.evaluate(() => stage.ex.turn.call.some(n => n.m % 12 === 11) && /B/.test(stage.scene.caption)))
    await click('band-first')
    await wait(() => stage.ex.turn.call.length === 0)
    await wait(() => stage.ex.turn.call.length === 3)
    assert.ok(await p.evaluate(() => stage.ex.turn.call.some(n => n.m % 12 === 11)))
    await p.keyboard.press('Escape')
    assert.deepEqual(await p.evaluate(() => [stage.ex.id, stage.state.tonic, stage.state.scale]), ['ruler','D','dorian'])
    await p.evaluate(() => stage.closeIdea())
    await p.evaluate(() => stage.lend('Find', {tonic:'Bb',scale:'phrygian'}, 'key'))
    await click('trade')
    assert.equal(await p.evaluate(() => stage.scene.title), 'B♭ Phrygian')
    await p.locator('#feet [data-k=play]').click()
    assert.ok(await p.evaluate(() => !stage.ex.playing))
    await click('end')
    await p.evaluate(() => {
      const hit = stage.search('call and answer')[0]
      if (hit.name !== 'Call and answer') throw Error('Missing from Find')
      hit.act()
    })
    assert.equal(await p.evaluate(() => stage.ex.id), 'call-answer')
    await click('end')
    await click('practice')
    await click('practice-trade')
    await click('end')
    await p.waitForTimeout(700)
    assert.ok(await p.evaluate(() => !stage.ex && !stage.going()))
    assert.deepEqual(errors, [])
    console.log('Song, unplugged call and space, permission refused, D Dorian, another call, return, scale, stop during load, Find and Practice passed')
  } finally { await browser.close() }
}
walk().catch(e => { console.error(e); process.exitCode = 1 })
