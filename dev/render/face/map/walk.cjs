'use strict'
// Run after serve.mjs. Use the Library and real presses, including the way
// out and back. Check the actual destinations against both original books.
const assert = require('node:assert/strict')
const { chromium } = require(process.env.PW || 'playwright')
;(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  try {
    // Keep the original Word route under test as well as the joined picture.
    // Remove just the new registration, as in the bare Frequency check.
    const bare = await b.newPage({ viewport: { width: 1720, height: 900 } })
    const faults = []
    bare.on('pageerror', e => faults.push(e.message))
    let removed = false
    await bare.route('**/face/ideas.js', async route => {
      const response = await route.fetch(), source = await response.text()
      const body = source.replace('chordEntry, distanceEntry, pitchEntry,', 'chordEntry, pitchEntry,')
      removed = body !== source
      await route.fulfill({ response, body })
    })
    await bare.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat')
    await bare.waitForFunction(() => window.stage?.words && stage.library && stage.catalogue)
    assert.ok(removed)
    await bare.evaluate(() => stage.open({ id: 'library' }))
    const click = id => bare.locator('[data-k="' + id + '"]').first().click()
    await click('seemap')
    await click('map-perfect-fifth')
    await click('iwperfect-fifth')
    assert.equal(await bare.evaluate(() => stage.ex.id), 'word:perfect-fifth')
    await click('atlas-back')
    assert.equal(await bare.evaluate(() => stage.ex.term), 'perfect-fifth')
    assert.deepEqual(faults, [])
    await bare.close()

    const p = await b.newPage({ viewport: { width: 1720, height: 900 } })
    const errors = []
    p.on('pageerror', e => errors.push(e.message))
    p.setDefaultTimeout(12000)
    await p.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat')
    await p.waitForFunction(() => window.stage?.words && stage.library && stage.catalogue)
    const press = id => p.locator('[data-k="' + id + '"]').first().click()
    const term = () => p.evaluate(() => stage.ex?.term)
    const search = p.locator('#idea input')
    const opening = await p.evaluate(() => {
      stage.open({ id: 'library' })
      return JSON.stringify([stage.state.inst, stage.state.tuning, stage.state.tonic, stage.state.scale, stage.song?.title])
    })
    await press('seemap')
    assert.equal(await term(), 'pitch')
    assert.equal(await p.getByText('No matching word.').isVisible(), false)
    await press('map-perfect-fifth')
    assert.equal(await term(), 'perfect-fifth')
    await p.waitForFunction(() => stage.ex.busy)
    await press('iplay')
    assert.equal(await p.evaluate(() => stage.ex.busy), false)
    const power = p.locator('#pic [data-term="power-chord"]')
    await power.focus()
    assert.match(await p.textContent('#map-note'), /third/)
    await p.keyboard.press('Enter')
    assert.equal(await term(), 'power-chord')
    assert.match(await p.textContent('#map-note'), /third/)
    await press('iBack')
    assert.equal(await term(), 'perfect-fifth')
    await press('iwperfect-fifth')
    assert.deepEqual(await p.evaluate(() => [stage.ex.id, stage.ex.o.term, !!stage.ex.bare]),
      ['distance', 'perfect-fifth', false])
    await press('atlas-back')
    assert.equal(await term(), 'perfect-fifth')
    await press('map-lesson')
    await p.waitForFunction(() => document.querySelector('#idea article')?.innerText.length > 200)      // the lesson opens beside the map
    await press('atlas-back')
    assert.equal(await term(), 'perfect-fifth')
    await search.fill('Phrygian')
    await search.press('Enter')
    assert.equal(await term(), 'phrygian')
    await press('map-picture-0')
    assert.deepEqual(await p.evaluate(() => [stage.ex.id, stage.state.scale]), ['ruler', 'phrygian'])
    await press('atlas-back')
    assert.equal(await term(), 'phrygian')
    await search.fill('polymetre')
    await search.press('Enter')
    await press('map-picture-0')
    assert.equal(await p.evaluate(() => stage.ex.id), 'r:polymetre')
    await press('atlas-back')
    assert.equal(await term(), 'polymetre')
    await press('idone')
    assert.equal(await p.evaluate(() => JSON.stringify([stage.state.inst, stage.state.tuning, stage.state.tonic, stage.state.scale, stage.song?.title])), opening)
    console.log('Library, two starts, sound, Stop, keyboard, Back, word, lesson, search, Mode ruler, rhythm and return passed.')
    const result = await p.evaluate(async () => {
      const { about } = await import('/dev/render/face/ideas.js')
      let words = 0, sounds = 0, lessons = 0, pictures = 0
      const wrong = []
      for (const [id, t] of Object.entries(stage.words.t)) {
        stage.showIdea('map', { term: id })
        const key = name => document.querySelector('#idea [data-k="' + name + '"]')
        if (key('iw' + id)?.textContent === 'Word') words++
        else wrong.push([id, 'word'])
        if (!!key('iplay') !== !!t.h) wrong.push([id, 'sound'])
        if (key('iplay')) sounds++
        const read = t.G?.guitar?.read || t.g?.read
        if (read) {
          const title = stage.library.readings.find(r => r.id === read)?.title
          if (!title || !key('map-lesson')?.textContent.includes(title)) wrong.push([id, read])
          lessons++
        } else if (key('map-lesson')) wrong.push([id, 'extra lesson'])
        if (about(id).length !== document.querySelectorAll('#idea [data-k^=map-picture-]').length) wrong.push([id, 'pictures'])
        pictures += about(id).length
      }
      return { words, sounds, lessons, pictures, wrong }
    })
    console.log(result)
    assert.equal(result.words, 320)
    assert.equal(result.sounds, 238)
    assert.deepEqual(result.wrong, [])
    assert.deepEqual(errors, [])
  } finally { await b.close() }
})().catch(e => { console.error(e); process.exitCode = 1 })
