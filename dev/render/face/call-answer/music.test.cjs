'use strict'
const assert = require('node:assert/strict')
const { test } = require('node:test')
const engines = require('../tools/engines.cjs').load('model', 'call-answer/music')

test('One hand, all scale colours, in several keys, tunings and capo positions', async () => {
  const { kit, model, 'call-answer/music': music } = await engines
  const tunings = globalThis.IntervalInstruments.TUNINGS
  let count = 0
  for (const tonic of ['D', 'Bb', 'Fs']) for (const { id: scale } of [...kit.SCALES, ...kit.MODES]) {
    const key = kit.makeKey(tonic, scale)
    for (const t of tunings) for (const capo of [0, 5]) {
      const state = model.clean({ tonic, scale, inst: t.instrument, tuning: t.id, capo })
      const h = music.hand(state)
      for (const again of [false, true]) {
        const phrase = h.call([], again)
        const what = [tonic, scale, t.id, capo].join(' ')
        assert.ok([2,3].includes(phrase.length), what)
        assert.ok(phrase.some(n => n.m % 12 === h.target), what)
        assert.ok(phrase.every(n => key.byPc.has(n.m % 12)), what)
        if (scale === 'dorian' && tonic === 'D') assert.equal(h.name(h.target), 'B')
        const frets = phrase.map(n => n.f)
        assert.ok(Math.min(...frets) >= capo && Math.max(...frets) - Math.min(...frets) <= 3, what)
        for (const n of phrase) assert.equal(n.f + t.midi[n.s], n.m, what)
        const more = [0, 2, 4, 7, 2, 5].map((offset, i) => ({ m: 55 + offset, f: i * 13000 }))
        const extended = h.call(more, again).map(n => n.f)
        assert.ok(Math.max(...extended) - Math.min(...extended) <= 3, what)
        count++
      }
    }
  }
  console.log(count, 'calls')
})

test('Only a longer phrase stretches the next call, keeping its rests and the hand still', async () => {
  const { model, 'call-answer/music': music } = await engines
  const h = music.hand(model.clean({ tonic: 'D', scale: 'dorian', tempo: 60 }))
  const heard = [0, .25, 1.25, 1.75, 2].map((t,j) => ({ f: t*48000, m: [57,59,60,59,57][j] }))
  const line = h.call(heard)
  assert.deepEqual(line.map(n => n.at), [0, .25, 1.25, 1.75, 2])
  assert.equal(h.call(heard.slice(0, 2)).length, 2)
  assert.equal(h.call().length, 3)
  const frets = line.map(n => n.f)
  assert.ok(Math.max(...frets) - Math.min(...frets) <= 3)
})

test('The band can read every scale backing and there is no written lead', async () => {
  const { kit, model, 'call-answer/music': music } = await engines
  const { Song } = await import('../../../src/ensemble/song.mjs')
  for (const { id: scale } of [...kit.SCALES, ...kit.MODES]) {
    const state = model.clean({ tonic: 'D', scale })
    const { doc } = music.backing(state)
    const s = new Song(doc)
    assert.ok(s.chart.bars.length)
    if (kit.MODES.some(x => x.id === scale)) {
      const k = kit.makeKey(state.tonic, scale)
      assert.ok(s.chart.bars[0].chords[0].c.tones.every(t => k.byPc.has(t.pc)), scale)
    }
    assert.ok(doc.loop && doc.quiet.lead && !doc.soloist && !doc.pair && !doc.tune)
    if (scale === 'dorian') assert.equal(s.chart.bars[0].chords[0].sym, 'Dm6')
  }
})
