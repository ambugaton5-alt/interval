'use strict'
// Start serve.mjs, then PW=playwright PORT=41760 node places/routes.cjs
const assert = require('node:assert/strict')
const { chromium } = require(process.env.PW || 'playwright')
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&mute'
const eq = assert.deepEqual
const names = 'C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' ')
// Open notes in physical string order. The banjo's G4 starts at fret 5.
const rigs = {
  guitar: ['standard', 22, [40,45,50,55,59,64]],
  guitar7: ['sevenString', 24, [35,40,45,50,55,59,64]],
  guitar8: ['eightString', 24, [30,35,40,45,50,55,59,64]],
  bass: ['bassStandard', 21, [28,33,38,43]],
  ukulele: ['ukuleleHighG', 15, [67,60,64,69]],
  banjo: ['banjoOpenG', 22, [67,50,55,59,62]]
}
const columns = {
  'Same pitch': ['lens.E02', 'find-note?level=4', 'lens.P01.1', 'lens.P05.1', 'lens.P05.3'],
  'One octave': ['lens.E03', 'find-note?level=5', 'lens.P01.4'],
  'Any octave': ['lens.E01', 'find-note?level=1', 'find-note?level=2', 'find-note?level=3', 'find-note?level=6', 'lens.P01.3']
}
let opened = 0, revealed = 0, faults = 0
const errors = []
function view() {
  const col = document.querySelector('#idea')
  const ink = stage.ex.drawn(stage.M.idea)
  return {
    id:stage.ex.id, selected:col.querySelector('[aria-label="Find"] [aria-pressed="true"]')?.textContent,
    title:col.querySelector('h1').textContent, told:col.querySelector('.told').textContent,
    moved:col.querySelector('p.note').textContent, tuning:col.querySelector('select').value,
    notes:stage.scene.notes.map(({s,f,midi}) => [s,f,midi]),
    words:Object.fromEntries(ink.filter(x => x.t === 'text').map(x => [x.id,x.text])),
    marks:ink.map(x => x.id), over:col.scrollWidth - col.clientWidth
  }
}
function hidden(row, wanted) {
  eq(row.id, 'places')
  eq(row.selected, wanted)
  eq(row.notes.length, wanted === 'Any octave' ? 0 : 1, 'extra note before guessing')
  assert.ok(!row.marks.some(id => /^(row1|fret1|join|octave|stop1)$/.test(id)), 'answer in ink')
  assert.doesNotMatch(row.told, /\d+ (?:half steps?|frets?)|fret \d+/, 'answer in words')
  assert.ok(row.over <= 1, 'column clips')
  opened++
}

function all(inst, before, after) {
  const [tuning, last, open] = rigs[inst]
  eq(after.tuning, tuning)
  const anchor = before.notes[0]
  const pc = names.indexOf(before.title.split(' ')[1])
  if (!anchor) assert.notEqual(pc, -1)
  const places = []
  for (const [s, pitch] of open.entries()) {
    const first = inst === 'banjo' && s === 0 ? 5 : 0
    for (let f = first; f <= last; f++) {
      const midi = pitch + f - first
      if (!anchor ? midi % 12 === pc : Math.abs(midi - anchor[2]) === (before.selected === 'One octave' ? 12 : 0)) {
        places.push([s,f,midi])
      }
    }
  }
  if (anchor && before.selected === 'One octave') places.push(anchor)
  eq(after.notes.sort(), places.sort(), inst + ' ' + before.selected)
  revealed++
}

function pair(row, tuning, open) {
  const f = 47 - open
  eq(row.tuning, tuning)
  eq(row.notes, [[1,2,47],[0,f,47]], 'wrong B2 after retuning')
  eq(row.words.row1, 'String 6')
  eq(row.words.pitch1, 'B2')
  eq(row.words.fret1, 'Fret ' + f, 'printed the old fret')
  assert.ok(row.marks.includes('join'))
}
async function press(p, s, f) {
  const {x,y} = await p.evaluate(([s,f]) => stage.board.where(s,f), [s,f])
  await p.mouse.click(x,y)
}
async function retune(p) {
  const before = await p.evaluate(view)
  hidden(before, 'Same pitch')
  eq(before.notes, [[1,2,47]])
  await press(p, 0, 7)
  pair(await p.evaluate(view), 'standard', 40)
  await p.locator('select[data-k="places-tuning"]').selectOption('dropD')
  const changed = await p.evaluate(view)
  pair(changed, 'dropD', 38)
  assert.match(changed.moved, /string 6.*fret 7.*fret 9/i)
  for (const fn of [
    () => hidden({...before, notes:changed.notes}, 'Same pitch'),
    () => hidden({...before, marks:changed.marks}, 'Same pitch'),
    () => hidden({...before, told:changed.told}, 'Same pitch'),
    () => pair({...changed, notes:[[1,2,47],[0,7,45]]}, 'dropD', 38),
    () => pair({...changed, words:{...changed.words, fret1:'Fret 7'}}, 'dropD', 38)
  ]) {
    assert.throws(fn, /extra note|answer in ink|answer in words|wrong B2|printed the old fret/)
    faults++
  }
  await p.keyboard.press('Escape')
  eq(await p.evaluate(() => [!!stage.ex, stage.state.tuning]), [false, 'standard'])
}

async function run() {
  const browser = await chromium.launch({args:['--mute-audio']})
  try {
    for (const [width,height] of [[1720,900],[3440,1440]]) for (const day of [false,true]) {
      const page = await browser.newPage({viewport:{width,height}})
      page.on('pageerror', e => errors.push(e.message))
      await page.goto(url + (day ? '&day' : '') + '#/practice/lens.E16')
      await page.waitForFunction(() => window.stage?.library && stage.catalogue && stage.ex?.id === 'places')
      await retune(page)
      for (const [mode, paths] of Object.entries(columns)) {
        for (const path of paths) {
          await page.evaluate(a => stage.goTo('#/practice/' + a), path)
          hidden(await page.evaluate(view), mode)
          await page.evaluate(() => stage.closeIdea())
        }
      }
      for (const [inst,[tuning]] of Object.entries(rigs)) for (const hand of ['left','right']) {
        await page.evaluate(patch => stage.change(patch), {inst, tuning, hand})
        eq(await page.evaluate(() => [stage.state.inst,stage.state.hand]), [inst,hand])
        for (const [href, mode] of [
          ['#/fretboard/explain?demo=D01','Same pitch'],
          ['#/fretboard/explain?demo=D01&step=4','One octave'],
          ['#/practice/find-note?level=3','Any octave']
        ]) {
          await page.evaluate(a => stage.goTo(a), href)
          const before = await page.evaluate(view)
          hidden(before, mode)
          await page.evaluate(() => document.querySelector('#idea [data-k=iShowall]').click())
          all(inst, before, await page.evaluate(view))
          await page.evaluate(() => stage.closeIdea())
        }
      }
      console.log(width + ' × ' + height, day ? 'day' : 'night', '6 instruments, both hands, B2 on string 6 from 7 to 9 and back')
      await page.close()
    }
    eq(errors, [])
    console.log(opened, 'openings without an answer,', revealed, 'complete necks,', faults, 'faults caught')
  } finally { await browser.close() }
}
run().catch(e => { console.error(e); process.exitCode = 1 })
