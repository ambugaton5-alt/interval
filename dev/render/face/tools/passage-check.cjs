'use strict'
// PORT=41799 CHROME=/path/to/chromium node dev/render/face/tools/passage-check.cjs
// With PORT set, start serve.mjs on that port first. Otherwise this test starts its own.
// No existing profile, saved music or input device. Chromium is muted at the speaker.
const { chromium } = require(process.env.PW || 'playwright')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const path = require('node:path')

async function test(page, transport) {
  if (transport) {
    await page.exposeFunction('dragSelectedBars', async () => {
      const points = await page.locator('#under .barr[data-bar]').evaluateAll(bars => bars.map(el => {
        const { left, top, width, height } = el.getBoundingClientRect()
        return [left + width / 2, top + height / 2]
      }))
      if (points.length !== 2) throw Error('Expected two bars in section B')
      await page.mouse.move(...points[0])
      await page.mouse.down()
      await page.mouse.move(...points[1], { steps: 4 })
      await page.mouse.up()
    })
  }
  return page.evaluate(async live => {
    const S = stage, B = S.band, raw = B.raw(), A = raw.mods.arranger, W = await import('./write.js')
    if (B.isNew() || raw !== window.IntervalBand) throw Error('Expected the app band')
    const lines = [], failed = []
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
    const check = (ok, what) => { if (!ok) failed.push(what) }
    const near = (a, b) => Math.abs(a - b) < 1e-5
    const first = (arr, s, i) => arr.marks.find(m => m.si === s && m.bi === i && m.seg === 0).t
    const end = (arr, t) => arr.marks.find(m => m.t > t && m.seg === 0)?.t ?? arr.length
    // The original review's window. Sort the multiset, including repeated hits.
    const span = (arr, t, length) => arr.events.filter(e => e.t >= t - .01 && e.t < t + length - .01)
    const step = (e, t, bpm) => Math.round((e.t - t) * bpm / 15)
    const drums = (arr, t, length, bpm) => span(arr, t, length)
      .filter(e => e.inst === 'drums' && e.k === 'hit' && ['K', 'S', 'H', 'R'].includes(e.p))
      .map(e => e.p + '@' + step(e, t, bpm)).sort()
    const tracks = new Map(S.list.map(x => [x.id, x]))
    const target = 'v2:heavy-riff-pocket'

    async function catalogue() {
      const { ideas } = await fetch('heard/heard.json').then(r => r.json())
      const seen = new Set(), songs = new Map(), counts = [[0, 0], [0, 0]]
      const errors = { passage: [], some: [] }
      let bars = 0
      for (const e of ideas.flatMap(i => i.examples)) {
        if (e.kind !== 'song' || e.sectionIndex !== e.endSectionIndex) continue
        const s = e.sectionIndex, a = e.bar - 1, b = e.endBar - 1, key = [e.id, s, a, b].join('/')
        const track = tracks.get(e.id), sec = track.sections[s], pattern = track.patterns?.[sec.beat]
        if (seen.has(key) || !(pattern?.bars > 1) || !track.parts?.drums?.on ||
            track.parts.drums.vol === 0 || sec.mute?.drums) continue
        seen.add(key)
        if (!songs.has(e.id)) {
          const form = B.build(track)
          songs.set(e.id, { form, whole: B.score(form), copy: JSON.stringify(form) })
        }
        const group = counts[Number(!!(a % pattern.bars))]
        group[0]++
        const { form, whole, copy } = songs.get(e.id)
        const cuts = { passage: B.score(W.passage(form, [s, a], [s, b])), some: B.score(W.some(form, s, b, a)) }
        check(JSON.stringify(form) === copy, key + ' changed its source form')
        for (const [kind, cut] of Object.entries(cuts)) {
          check(cut.bars === b - a + 1, key + ' ' + kind + ' bar count')
          for (let i = a; i <= b; i++) {
            if (kind === 'passage') bars++
            const t = first(whole, s, i), at = first(cut, 0, i - a), duration = end(whole, t) - t
            const want = drums(whole, t, duration, form.tempo), got = drums(cut, at, duration, form.tempo)
            if (i === a && kind === 'passage' && !same(want, got)) group[1]++
            if (!same(want, got) || !near(t - first(whole, s, a), at) || !near(end(cut, at) - at, duration))
              errors[kind].push(key + ' bar ' + (i + 1) + ' expected ' + want + ' got ' + got)
          }
        }
      }
      lines.push((live ? 'After Play ' : 'Before Play ') + JSON.stringify({ songs: songs.size, ranges: seen.size, counts, bars }))
      check(songs.size === 20 && seen.size === 123 && counts[0][0] === 71 && counts[1][0] === 52,
        'Catalogue coverage changed. Review the new ranges.')
      for (const [kind, bad] of Object.entries(errors)) {
        lines.push(kind + ': ' + bad.length + ' of ' + bars + ' bars differ')
        check(!bad.length, (live ? 'After Play ' : 'Before Play ') + kind + ': ' + bad.slice(0, 3).join(' | '))
      }
    }

    // The band's real transport loads the v2 players on demand. Compare each
    // excerpt with a full arrangement made with the same players, after start.
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
    async function started(label, counted = false) {
      const limit = performance.now() + 45000
      while (!B.playing() && performance.now() < limit) await wait(30)
      if (!B.playing() || B.isNew() || !raw.playing) throw Error(label + ' did not play: ' + B.reason())
      const T = raw.transport, a = T.ctx.createAnalyser(), signal = new Float32Array(a.fftSize)
      const gate = T.outputGate || T.node
      gate.connect(a)
      const countIn = new Set()
      let peak = 0, where
      for (let i = 0; i < 300; i++) {
        await wait(20)
        a.getFloatTimeDomainData(signal)
        for (const x of signal) peak = Math.max(peak, Math.abs(x))
        where = B.where()
        if (where?.counting) countIn.add((where.beat + 1) + '/' + where.beats)
        if (where && !where.counting && peak > .001) break
      }
      gate.disconnect(a)
      check(peak > .001 && where && !where.counting, label + ' no live signal or cursor')
      if (counted) check(same([...countIn], ['1/3', '2/3', '3/3']), label + ' count-in ' + [...countIn])
      lines.push(label + ' output peak ' + peak.toFixed(4) + ', playing ' + where?.name)
      return T.arr
    }
    // Work from the actual instructions in Pedal bars 2–8. Every seventh
    // sixteenth is a kick accent. Two extra kicks follow at offsets 2 and 3.
    const count = (n, stride) => Array.from({ length: n }, (_, i) => i * stride)
    const accents = count(16, 7), rides = count(28, 4)
    const kicks = accents.flatMap(i => [i, i + 2, i + 3])
    const written = tracks.get(target).patterns.sevens.lanes
    const slots = (lane, hit) => [...lane.s.slice(16)].flatMap((c, i) => hit(c) ? [i] : [])
    check(same(slots(written.K, c => c === 'X'), accents) && same(slots(written.K, c => c !== '.'), kicks)
      && same(slots(written.R, c => c !== '.'), rides), 'Written seven against four changed')
    const poly = (arr, start, bpm) => {
      const events = span(arr, start, 112 * 15 / bpm)
      const lane = p => events.filter(e => e.inst === 'drums' && e.k === 'hit' && e.p === p)
      const k = lane('K'), r = lane('R')
      return same(k.map(e => step(e, start, bpm)), kicks) && same(r.map(e => step(e, start, bpm)), rides)
        && accents.every((_, i) => k[i * 3].v > Math.max(k[i * 3 + 1].v, k[i * 3 + 2].v))
    }
    const f = B.build(tracks.get(target))
    if (live) {
      S.open({ id: 'word', w: 'polymetre' })
      for (let i = 0; i < 500 && !document.querySelector('[data-k=ins0]'); i++) await wait(20)
      document.querySelector('[data-k=ins0]').click()
      const played = await started('Polymetre')
      check(S.song.id === 'heard:' + target + ':2:2:2:8', 'Wrong Polymetre passage ' + S.song.id)
      check(!!window.IntervalBandV2, 'v2 players did not load')
      const transport = raw.transport, deadline = performance.now() + (played.length + 5) * 1000
      const performanceOne = JSON.stringify(played.events)
      let repeated = false
      while (performance.now() < deadline) {
        await wait(30)
        const pos = B.where()
        if (transport.cycle && pos?.bar === 0 && pos.beat === 1) {
          repeated = true
          break
        }
      }
      check(repeated && poly(transport.arr, 0, 120) && JSON.stringify(transport.arr.events) === performanceOne,
        'The Polymetre loop did not return to the same seven against four')
      lines.push('Polymetre second pass, ride onsets ' + transport.arr.events.filter(e => e.inst === 'drums' && e.p === 'R').length)
      S.halt()
      for (const bpm of [120, 90]) {
        const form = { ...f, tempo: bpm }, whole = B.score(form), t = first(whole, 2, 1)
        const length = 112 * 15 / bpm
        const parts = { passage: B.score({ ...S.song.form, tempo: bpm }), some: B.score(W.some(form, 2, 1, 7)) }
        if (bpm === 120) parts.transport = played
        else {
          S.change({ tempo: bpm })
          S.start(0)
          parts.transport = await started('Slower Polymetre')
          S.halt()
        }
        check(poly(whole, t, bpm), 'Whole Polymetre passage ' + bpm)
        for (const [kind, arr] of Object.entries(parts)) {
          const label = 'Polymetre ' + kind + ' at ' + bpm
          check(near(arr.length, length) && poly(arr, 0, bpm), label + ' lost seven against four')
          check(same(drums(whole, t, length, bpm), drums(arr, 0, length, bpm)), label + ' drums')
          for (const inst of ['bass', 'gtr', 'gtr2']) {
            const notes = (score, at) => span(score, at, length)
              .filter(e => e.inst === inst && (e.k === 'on' || e.k === 'pluck'))
              .map(e => step(e, at, bpm) + ':' + e.n).sort()
            const want = notes(whole, t), got = notes(arr, 0)
            check(want.length && same(want, got), label + ' ' + inst + ' expected ' + want.length +
              ' attacks, got ' + got.length + ', first missing ' + want.find(x => !got.includes(x)))
          }
        }
        lines.push(bpm + ' bpm, ' + Object.keys(parts).join(', ') + ', ride onsets ' +
          parts.passage.events.filter(e => e.inst === 'drums' && e.k === 'hit' && e.p === 'R').length)
      }
    } else {
      const whole = B.score(f), t = first(whole, 2, 1)
      check(poly(whole, t, f.tempo), 'Original Polymetre passage')
      const shifted = W.passage(f, [2, 1], [2, 7])
      if (shifted.sections[0].origin) shifted.sections[0].origin.bi = 0
      check(!poly(B.score(shifted), 0, f.tempo), 'Missed a one-bar shift')
      const lost = { ...whole, events: whole.events.filter(e => !(e.inst === 'drums' && e.p === 'R' && near(e.t, t + 12))) }
      check(!poly(lost, t, f.tempo), 'Missed a missing ride in the final bar')
    }
    // Keep source coordinates through a cut spanning two sections, a cut
    // of that cut and the two single-bar takes in the version comparison.
    const source = B.score(f)
    const two = W.passage(f, [1, f.sections[1].bars - 1], [2, 7])
    const nested = W.some(W.some(two, 1, 1, 7), 0, 2, 4)
    const changed = W.setChord(f, 2, 3, 0, { root: 7, q: '7' })
    const takes = W.firstDifference(f, changed).takes
    for (const [kind, excerpt, section, from, n] of [
      ['cross-section', two, 1, 0, 8], ['nested', nested, 0, 3, 3],
      ['first take', takes[0].form, 0, 3, 1], ['second take', takes[1].form, 0, 3, 1]
    ]) {
      const arr = B.score(excerpt)
      for (let i = 0; i < n; i++) {
        const want = drums(source, first(source, 2, from + i), 2, 120)
        check(same(want, drums(arr, first(arr, section, i), 2, 120)), kind + ' lost source bar ' + (from + i + 1))
      }
    }

    // I at 120 in 4/4, then I and V7 at 100 in 3/4 in D.
    const chart = B.loop({ tonic: 'C', scale: 'major', tempo: 120, meter: '4/4',
      bars: ['I'], title: 'Section check', name: 'A', style: 'pop' })
    const firstBar = chart.sections[0]
    firstBar.bars = 1
    firstBar.chords.length = 1
    chart.sections.push({ ...firstBar, id: 'b', name: 'B', key: { tonic: 'D', mode: 'major' },
      meter: '3/4', tempo: 100, bars: 2, chords: [[{ root: 0, q: 'maj' }], [{ root: 7, q: '7' }]] })
    const bar = 3 * 60 / 100, start = 4 * 60 / 120
    function right(arr, kind) {
      const full = kind === 'full', si = kind === 'some' || kind === 'passage' ? 0 : 1
      const offset = full ? start : 0
      const marks = [...(full ? [['C', 0, 0, 0, 0]] : []), ['D', si, 0, offset, 2], ['A7', si, 1, offset + bar, 9]]
      return near(arr.length, offset + 2 * bar) && arr.marks.length === marks.length &&
        (full || (arr.beatsPerBar === 3 && near(arr.secPerBeat, 60 / 100))) &&
        marks.every(([name, s, b, t, root], i) => {
          const m = arr.marks[i]
          return m.name === name && m.si === s && m.bi === b && m.seg === 0 && near(m.t, t) &&
            arr.events.some(e => e.inst === 'bass' && e.k === 'on' && Math.abs(e.t - t) < .02 && e.n % 12 === root)
        })
    }
    const forms = { full: chart, only: chart, some: W.some(chart, 1, 0, 1), passage: W.passage(chart, [1, 0], [1, 1]) }
    // Follow the actual heard-position clock into the second bar in D.
    // The score alone cannot tell us what the beat cursor or click uses.
    async function follow(label, from, spb, entry) {
      const T = raw.transport, zero = T.startFrame / T.sr
      const ticks = B.beats(10)?.filter(e => e.t - zero >= from - .001) ?? []
      const want = Array.from({ length: 6 }, (_, i) => [from + spb * i, i % 3 === 0])
      const expected = want.filter(([t]) => t >= T.ctx.currentTime - zero - 1e-6)
      check(ticks.length === expected.length && ticks.length >= 4 && ticks.every((e, i) =>
        near(e.t - zero, expected[i][0]) && e.first === expected[i][1]), label + ' wrong click grid')
      const seen = new Set(), until = performance.now() + 8000
      while (performance.now() < until) {
        const w = B.where()
        if (w && !w.counting) {
          if (w.name === 'D') seen.add((w.beat + 1) + '/' + w.beats)
          if (w.section === entry && w.bar === 1) {
            check(w.name === 'A7' && w.beats === 3 && w.seg === 0, label + ' wrong landing ' + w.name)
            break
          }
        }
        await wait(25)
      }
      check(performance.now() < until && same([...seen], ['1/3', '2/3', '3/3']), label + ' D to A7 beats ' + [...seen])
    }
    for (const [kind, form] of Object.entries(forms)) {
      const label = (live ? 'Transport ' : 'Score ') + kind
      let arr
      if (live) {
        S.openSong({ id: 'section-check-' + kind, title: chart.title, form, key: form.key, tempo: form.tempo })
        S.song.only = kind === 'only'
        S.start(S.song.only ? 1 : 0)
        arr = await started(label)
        await follow(label, kind === 'full' ? start : 0, 60 / 100, kind === 'full' || kind === 'only' ? 1 : 0)
        if (kind !== 'full') {
          const T = raw.transport, gate = T.outputGate || T.node, meter = T.ctx.createAnalyser()
          const samples = new Float32Array(meter.fftSize), until = performance.now() + 6000
          gate.connect(meter)
          let crossed = false
          while (performance.now() < until) {
            await wait(20)
            const at = B.where()
            if (!T.cycle || at?.name !== 'D' || at.bar !== 0 || at.beats !== 3) continue
            meter.getFloatTimeDomainData(samples)
            if (!samples.some(x => Math.abs(x) > .001)) continue
            crossed = true
            break
          }
          gate.disconnect(meter)
          check(crossed && right(T.arr, kind) && same(arr.events, T.arr.events), label + ' changed on repeat')
          lines.push(label + ' checked the return from A7 to D on the second pass')
        }
        S.halt()
      } else {
        arr = kind === 'only' ? A.arrange(form, { only: 1, ending: false, realtime: true, engine: 'v2' }) : B.score(form)
      }
      const report = label + ' ' + arr.marks.map(m => m.name + '@' + +m.t.toFixed(3)).join(' ') + ' end ' + +arr.length.toFixed(3)
      lines.push(report)
      check(right(arr, kind), report + ' failed chord, position, length, beat or bass check')
    }
    // Slowing the source by a fifth changes 120 to 96 and the local 100
    // to 80. A direct excerpt at 100 must get there with the same gesture.
    if (live) for (const [kind, form] of Object.entries(forms)) {
      const label = 'Slower ' + kind, section = kind === 'full' || kind === 'only' ? 1 : 0
      const spb = 60 / 80, from = kind === 'full' ? 4 * 60 / 96 : kind === 'only' ? 3 * spb : 0
      S.openSong({ id: 'slower-' + kind, title: chart.title, form, key: form.key, tempo: form.tempo })
      S.song.only = kind === 'only'
      S.ui.count = true
      S.change({ tempo: section ? 96 : 80 })
      S.start(section)
      const arr = await started(label, true), marks = arr.marks.filter(m => m.si === section)
      const ticks = kind === 'only'
        ? arr.events.filter(e => e.inst === 'click' && e.k === 'tick' && e.t < arr.countIn)
        : raw.transport.countIn
      const report = label + ' ' + marks.map(m => m.name + '@' + +m.t.toFixed(3)).join(' ') + ' count-in ' +
        ticks.map(e => +e.t.toFixed(3)).join(' ')
      lines.push(report)
      check(ticks.length === 3 && ticks.every((e, i) => near(e.t, from - (3 - i) * spb)), report + ' wrong clicks')
      check(marks.length === 2 && marks[0].name === 'D' && near(marks[0].t, from) &&
        marks[1].name === 'A7' && near(marks[1].t, from + 3 * spb) && near(arr.length, from + 6 * spb),
      report + ' lost relative tempo')
      await follow(label, from, spb, section)
      S.halt()
      S.ui.count = false
    }
    if (live) for (const [bpm, local] of [[120, 100], [96, 80]]) {
      const label = 'Drag at ' + bpm, id = 'drag-' + bpm, spb = 60 / local
      S.openSong({ id, title: chart.title, form: chart, key: chart.key, tempo: chart.tempo }, { at: 1 })
      if (bpm !== chart.tempo) S.change({ tempo: bpm })
      await window.dragSelectedBars()
      const arr = await started(label)
      const report = label + ' -> ' + +(60 / arr.secPerBeat).toFixed(3) + ' bpm, ' + S.song.id
      lines.push(report)
      check(S.song.id === 'bars:' + id + ':1:0:1' && arr.beatsPerBar === 3 && near(arr.secPerBeat, spb) &&
        near(arr.length, 6 * spb) && same(arr.marks.map(m => m.name), ['D', 'A7']), report)
      await follow(label, 0, spb, 0)
      S.halt()
      S.leave()
      check(S.song.id === id && S.state.pos === 1 && S.state.tempo === bpm, label + ' did not return to the source bar')
    }
    if (!live) {
      for (const field of ['key', 'meter', 'tempo']) {
        const broken = structuredClone(chart)
        delete broken.sections[1][field]
        check(!right(B.score(broken), 'full'), 'Missed a dropped local ' + field)
      }
      // A held seventh with a bass note crosses the section boundary. In
      // the next 3/4 bar the second chord falls on beat three (two + one).
      const tied = structuredClone(chart), V = { root: 7, q: '7' }
      tied.sections[0].chords = [[{ ...V, bass: 11 }]]
      tied.sections[1].key.tonic = 'C'
      tied.sections[1].chords = [[null], [{ root: 0, q: 'maj' }, V]]
      for (const [name, arr, offset] of [
        ['whole', B.score(tied), start],
        ['only', A.arrange(tied, { only: 1, ending: false }), 0],
        ['some', B.score(W.some(tied, 1, 0, 1)), 0],
        ['passage', B.score(W.passage(tied, [1, 0], [1, 1])), 0]
      ]) {
        const marks = arr.marks.filter(m => m.t >= offset)
        check(same(marks.map(m => m.name), ['G7/B', 'C', 'G7']) &&
          marks.every((m, i) => near(m.t - offset, [0, bar, bar + 2 * 60 / 100][i])) &&
          arr.events.some(e => e.inst === 'bass' && e.k === 'on' && near(e.t, offset) && e.n % 12 === 11),
        name + ' lost the held G7/B, its bass or the next split bar')
      }
    }
    await catalogue()
    return { lines, failed }
  }, transport)
}

async function run() {
  const port = Number(process.env.PORT || 41799), failures = []
  let server, browser
  try {
    if (!process.env.PORT) {
      server = spawn(process.execPath, [path.resolve(__dirname, '../serve.mjs'), String(port)], { stdio: ['ignore', 'pipe', 'inherit'] })
      if (!String((await once(server.stdout, 'data'))[0]).includes('The page:')) throw Error('Could not start test server')
    }
    browser = await chromium.launch({ executablePath: process.env.CHROME,
      args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
    for (const live of [false, true]) {
      const p = await browser.newPage({ viewport: { width: 1720, height: 900 } })
      p.on('pageerror', e => failures.push(e.message))
      await p.goto('http://127.0.0.1:' + port + '/stage.html?flat&light&day' + (live ? '' : '&mute'))
      await p.waitForFunction(() => window.stage?.library && stage.glossary && stage.catalogue && stage.band.ready())
      const { lines, failed } = await test(p, live)
      console.log(lines.join('\n'))
      failures.push(...failed)
      await p.close()
    }
    if (failures.length) throw Error(failures.length + ' failures\n' + failures.join('\n'))
    console.log('Five planted mistakes detected. App-band scores and live transport passed.')
  } finally {
    await browser?.close()
    server?.kill()
  }
}
run().catch(e => { console.error(e); process.exitCode = 1 })
