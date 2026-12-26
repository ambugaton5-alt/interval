// node atlas/count.mjs [--open]   --open needs serve.mjs and Playwright.
// The nine subject areas in map/order.test.mjs are the 224 theory ideas.
// Neither a lesson link nor the ordinary neck on a bare card is a picture.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import engines from '../tools/engines.cjs'
const { ideas, 'atlas/index': { buildAtlas } } = await engines.load('ideas','atlas/index')
const glossary = JSON.parse(readFileSync(new URL('../../../../terms.json', import.meta.url)))
const subjects = 'pitch rhythm intervals scales keys chords harmony melody form'.split(' ')
const words = Object.keys(glossary.t).filter(id => subjects.includes(glossary.t[id].c))
assert.equal(words.length,224)
const atlas = buildAtlas({glossary, pictures:ideas.ALL, changes:ideas.CHANGES, readings:[], exercises:[]})
const entries = words.map(id => [id, atlas.forWord(id).picture?.id ?? null])
if (process.argv.includes('--open')) {
  const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright')
  const b = await chromium.launch()
  try {
    const p = await b.newPage({viewport:{width:1720,height:900},reducedMotion:'reduce'})
    const errors = []
    p.on('pageerror', e => errors.push(e.message))
    await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute')
    await p.waitForFunction(() => window.stage?.library && stage.catalogue && stage.words && stage.band.ready())
    for (const [w, id] of entries) {
      const actual = await p.evaluate(w => {
        stage.open({ id:'word', w })
        const e = stage.ex
        const opened = [e.o.term, e.bare ? null : e.id]
        stage.closeIdea()
        return opened
      },w)
      assert.deepEqual(actual, [w,id])
    }
    assert.deepEqual(errors,[])
    console.log('Opened all',entries.length,'words through the Library')
  } finally { await b.close() }
}
const missing = entries.filter(([,id]) => !id).map(([w]) => w)
console.log(words.length - missing.length,'of',words.length,'with a picture,',missing.length,'without')
for (const c of subjects) {
  const list = missing.filter(w => glossary.t[w].c === c)
  if (list.length) console.log(c, '·', list.join(', '))
}
