'use strict'
// With serve.mjs running, SHOT=/path/outside/repo node atlas/word-walk.cjs target-note melody
// The word link is the only entrance under test. Keep opening and revealed
// states separate, including in the contact sheets. Omit SHOT for assertions only.
const { chromium } = require(process.env.PW || 'playwright')
const { mkdirSync, writeFileSync, readFileSync } = require('node:fs')
const { join } = require('node:path')
const assert = require('node:assert/strict')
const words = [...new Set(process.argv.slice(2))]
const dir = process.env.SHOT
const screens = [[1720,900], [3440,1440]]
// Open pitches, independent of IntervalInstruments, in physical string order.
const rigs = [
  ['guitar', 'standard', [40,45,50,55,59,64]],
  ['guitar7', 'sevenString', [35,40,45,50,55,59,64]],
  ['guitar8', 'eightString', [30,35,40,45,50,55,59,64]],
  ['bass', 'bassStandard', [28,33,38,43]],
  ['ukulele', 'ukuleleHighG', [67,60,64,69]],
  ['banjo', 'banjoOpenG', [67,50,55,59,62]],
  ['guitar', 'openD', [38,45,50,54,57,62]],
  ['guitar', 'openG', [38,43,50,55,59,62]]
]

async function prepare(rigs) {
  const { signsOf, sizes } = await import('/dev/render/face/signs.js')
  const pen = document.createElement('canvas').getContext('2d')
  const order = ['hear', 'guess', 'show', 'key', 'song', 'neck']
  const marks = ['♭','♯','𝄫','𝄪']
  const pitch = text => {
    const m = /^([A-G])([♭♯𝄫𝄪]*)$/u.exec(text)
    if (!m) return null
    return ('C D EF G A B'.indexOf(m[1]) + [...m[2]].reduce((v,a) =>
      v + [-1,1,-2,2][marks.indexOf(a)], 0) + 12) % 12
  }
  window.walk = ({ word, rig = 0, hand = 'right', night, reveal = false }) => {
    const [inst, tuning, open] = rigs[rig], issues = []
    const check = (condition, why) => { if (!condition) issues.push(why) }
    const row = stage.shelves().forWord(word)
    if (!row?.picture) throw Error('no picture for ' + word)
    if (!reveal) {
      if (stage.ex) stage.closeIdea()
      if (stage.state.tuning !== tuning || stage.state.hand !== hand)
        stage.change({ inst, tuning, hand, capo: 0 })
      stage.open({ id: 'word', w: word })
      // Most words open on their answer. Put the question first, then turn it over.
      const guess = document.querySelector('#idea [data-move=guess]')
      if (guess && !document.querySelector('#idea [data-move=show]')) guess.click()
      stage.ex.stop?.()
    } else {
      document.querySelector('#idea [data-move=show]').click()
      stage.ex.stop?.()
    }
    const leaf = document.querySelector('#idea .leaf')
    const sheet = stage.board.cur, scene = sheet.scene, s = stage.state
    check(stage.ex.id === row.picture.id && stage.ex.o.term === word && !stage.ex.bare, 'wrong page')
    check(s.inst === inst && s.tuning === tuning && s.hand === hand && !s.capo, 'instrument changed')
    check(s.night === night && sheet.night === night, 'wrong light')
    check(!/undefined|NaN/.test(leaf.innerText), 'missing words')
    check(leaf.scrollWidth <= leaf.clientWidth + 1, 'column overflows across')
    const controls = [...leaf.querySelectorAll('[data-move]')]
    const moves = controls.map(e => e.dataset.move)
    check(moves.includes('hear') && moves.join() === order.filter(k => moves.includes(k)).join(), 'shared actions ' + moves)
    for (const e of controls) {
      const r = e.getBoundingClientRect()
      check(r.width > 0 && r.bottom <= innerHeight && r.right <= innerWidth && e.scrollWidth <= e.clientWidth + 1,
        'clipped ' + e.dataset.move)
    }

    for (const n of scene.notes) {
      const first = inst === 'banjo' && n.s === 0 ? 5 : 0
      const actual = open[n.s] + n.f - first
      check(Number.isInteger(n.f) && n.f >= first && n.f <= scene.frets.count && n.midi === actual,
        'impossible fret or pitch ' + [n.s, n.f, n.midi])
      if (pitch(n.name) !== null) check(pitch(n.name) === actual % 12, 'wrong note ' + [n.s, n.f, n.name])
    }
    const { x, y, w, h } = stage.M.idea.pic
    const k = sheet.ppm, [x0, y0] = sheet.view
    const place = p => [(p[0] - x0) * k, (p[1] - y0) * k]
    const boxes = []
    const box = (name, l, t, r, b) => {
      check(l >= x - 1 && t >= y - 1 && r <= x+w+1 && b <= y+h+1, name + ' outside picture')
      for (const prior of boxes) {
        if (Math.min(r, prior.r) - Math.max(l, prior.l) > 1 && Math.min(b, prior.b) - Math.max(t, prior.t) > 1)
          issues.push(name + ' touches ' + prior.name)
      }
      boxes.push({name,l,t,r,b})
    }
    const labels = []
    for (const mark of signsOf(sheet, sizes(k))) if (mark.key.startsWith('d')) {
      for (const p of mark.prims) if (p.k === 'type') {
        labels.push(p.text)
        pen.font = (p.weight || 600) + ' 500px ' + (p.face || 'FaceSans') + ', FaceAcc'
        const a = p.size*k/500, m = pen.measureText(p.text), cap = pen.measureText('E')
        const [u,v] = place(p.p)
        const width = (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * a
        const l = u - (p.align === 'left' ? 0 : p.align === 'right' ? width : width/2)
        const base = v + (cap.actualBoundingBoxAscent - cap.actualBoundingBoxDescent) * a/2
        box(p.text, l, base - m.actualBoundingBoxAscent*a, l + width, base + m.actualBoundingBoxDescent*a)
      }
    }
    const pieces = scene.loose ?? []
    for (const n of pieces) {
      const [u,v] = place(n.p), r = 4.65*k
      box('piece ' + n.f, u-r, v-r, u+r, v+r)
    }
    const lines = [...leaf.children].filter(n => !n.matches('.atlas,.moves')).map(n => n.innerText)
    const question = [...lines, ...labels].find(t => t.includes('?') && t.trim().length > 1)
    if (!reveal) check(question, 'no question in the picture or column')
    check(labels.length || pieces.length, 'empty picture')
    check(!document.querySelector('#pic text'), 'text above the paper')
    if (reveal) check(!moves.includes('show'), 'answer did not open')
    return { issues, id: stage.ex.id, question, show: moves.includes('show'), notes: scene.notes.length,
      ink: labels.length, raised: pieces.filter(q => q.solid).map(q => q.label) }
  }
}

// Use the same browser to arrange the actual saved screenshots without
// depending on additional native image tools.
async function sheets(b, shots) {
  const p = await b.newPage()
  for (let i = 0; i < shots.length; i += 6) {
    const tiles = shots.slice(i, i+6).map(name => ({
      name, data: readFileSync(join(dir, name + '.jpg')).toString('base64')
    }))
    const data = await p.evaluate(async tiles => {
      const c = document.createElement('canvas')
      c.width = 1800
      c.height = 508 * Math.ceil(tiles.length / 2)
      const g = c.getContext('2d')
      g.fillStyle = '#343536'
      g.fillRect(0,0,c.width,c.height)
      g.fillStyle = '#fff'
      g.font = '18px sans-serif'
      g.imageSmoothingQuality = 'high'
      for (const [j, tile] of tiles.entries()) {
        const img = new Image()
        img.src = 'data:image/jpeg;base64,' + tile.data
        await img.decode()
        const x = j%2 * 900 + 5, y = Math.floor(j/2) * 508
        g.fillText(tile.name, x+5, y+24)
        g.drawImage(img, x, y+32, 890, 890*img.height/img.width)
      }
      return c.toDataURL('image/jpeg',.95).split(',')[1]
    }, tiles)
    writeFileSync(join(dir, 'sheet-' + (1+i/6) + '.jpg'), Buffer.from(data,'base64'))
  }
  await p.close()
}

async function main() {
  assert(words.length && words.every(w => /^[a-z0-9-]+$/.test(w)), 'Supply the word IDs as arguments')
  if (dir) mkdirSync(dir, {recursive:true})
  const errors = [], shots = [], questions = new Map()
  const b = await chromium.launch({args:['--mute-audio','--font-render-hinting=none']})
  let states = 0, notes = 0, instruments = 0
  try {
    for (const [width,height] of screens) for (const night of [false,true]) {
      const light = night ? 'night' : 'day'
      const p = await b.newPage({ viewport:{width,height}, colorScheme:night?'dark':'light', reducedMotion:'reduce' })
      p.on('pageerror', e => errors.push(e.message))
      await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute'+(night?'':'&day'))
      await p.waitForFunction(() => window.stage?.library && stage.catalogue && stage.words)
      await p.evaluate(prepare, rigs)
      await p.evaluate(() => document.fonts.ready)
      const run = async (word, rig, hand, save) => {
        for (const reveal of [false,true]) {
          const name = [word,width,light,reveal?'answer':'ask'].join('-')
          const result = await p.evaluate(o => window.walk(o), { word, rig, hand, night, reveal })
          states++
          notes += result.notes
          if (result.issues.length) errors.push([name,rigs[rig][1],hand,...result.issues])
          if (!reveal && save && result.question) {
            const prior = questions.get(result.question)
            if (prior && prior !== word) errors.push([word,'same question as',prior])
            questions.set(result.question,word)
          }
          if (save && dir) {
            await p.evaluate(async () => {
              await document.fonts.ready
              await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
            })
            await p.screenshot({ path:join(dir,name+'.jpg'),quality:94,animations:'disabled' })
            shots.push(name)
          }
          if (!result.show) break
        }
      }
      for (const word of words) await run(word,0,'right',true)
      if (width===1720 && night) for (let rig=0; rig<rigs.length; rig++) for (const hand of ['right','left']) {
        if (rig===0 && hand==='right') continue
        for (const word of words) await run(word,rig,hand,false)
        instruments++
      }
      await p.close()
      console.log(width,height,light,states,'states so far,',errors.length,'problems')
    }
    if (dir) {
      await sheets(b,shots)
      writeFileSync(join(dir,'walk.json'), JSON.stringify({words,shots,questions:[...questions],errors},null,2))
    }
    console.log(words.length,'words,',states,'states,',1+instruments,'instrument and hand pairs,',
      notes,'fret checks,',shots.length,'images,',errors.length,'problems')
    assert.deepEqual(errors,[])
  } finally { await b.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
