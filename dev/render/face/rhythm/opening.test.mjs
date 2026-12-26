// Drive the page's own callbacks. The browser test checks the shared strip
// which turns "Ask again" into Guess first and moves Hear it to the front.
import assert from 'node:assert/strict'
import { load } from '../tools/engines.cjs'
import { all } from './all.js'
const { 'rhythm/page': { rhythms } } = await load('rhythm/page')

function page(o) {
  const el = (tag, props = {}, ...children) => ({ tag, ...props, children: children.flat(Infinity) })
  let plan
  const svg = { querySelector() {} }
  const rhythm = { async play(id, next) { plan = next; return true }, stop() {} }
  const feedback = [], make = rhythms({ el, rhythm, store: {}, redraw() {}, open_() {}, pic: () => svg, wide: () => 60 }, {
    line() {}, piece() {}, hush() {},
    head() {}, songs() {}, words() {}, swap() {}, and: items => items.join(' and '),
    playKeyOf: (busy, name, on) => el('button', { 'data-k': 'iplay', on }, name),
    key: (name, on) => el('button', { 'data-k': name, on }, name),
    settleOn: (...args) => feedback.push(args)
  })
  const piece = make(o)
  function walk(items) {
    return items.flat(Infinity).filter(n => n?.tag).flatMap(n => [n, ...walk(n.children)])
  }
  const nodes = () => walk(piece.words())
  const cue = () => nodes().find(n => n.tag === 'p.read.ask')?.children[0]
  const button = name => nodes().find(n => n['data-k'] === name)
  const press = name => {
    const b = button(name)
    assert(b, piece.id + ' missing ' + name)
    b.on()
  }
  const play = (marks = []) => {
    press('iplay')
    const p = plan(0)
    piece.marks.push(...marks)
    press('iplay')
    return { plan: p, words: nodes().find(n => n.tag === 'p.told').children.join('') }
  }
  const editClick = index => {
    press('ichange')
    piece.draw({ pic: { w: 900, h: 300, x: 0, y: 0 }, k: 1, u: 14, back: x => x, up: y => y }, svg)
    const r = piece.R
    svg.onpointerdown({ clientX: r.x(r.M.click.slots[index].x), clientY: r.y(0) })
    press('ichange')
  }
  const hint = () => nodes().find(n => n.tag === 'p.note.how_')?.children[0]
  return { piece, cue, button, press, feedback, play, editClick, hint }
}

for (const { id, question, answer } of all) {
  const p = page({ term: id })
  assert.equal(p.cue(), answer, id)
  assert.ok(p.button('iplay') && p.button('ststrokes'))
  assert.ok(!p.button('ihad') && !p.button('inot') && !p.button('Show me'))
  assert.equal(p.piece.busy, false)
  assert.deepEqual(p.piece.selection, { seen: true, step: 'strokes' })
  const hasFeel = !!p.button('ifl0')
  assert.ok(p.button('ichange'))
  p.press('Ask again')
  assert.equal(p.cue(), question)
  assert.ok(p.button('iplay') && !p.button('ststrokes'))
  assert.equal(p.piece.selection.seen, false)
  assert.ok(!p.button('ifl0') && !p.button('ichange'), 'keep Show me available on ' + id)
  assert.equal(page({ term: id, seen: false }).cue(), question)
  p.press('Show me')
  assert.equal(!!p.button('ifl0'), hasFeel)
  assert.ok(p.button('ichange'))
  assert.equal(p.cue(), answer)
  assert.deepEqual(p.feedback, [])
  p.press('inot')
  assert.deepEqual(p.feedback, [['r:' + id, false]])
  p.press('stmemory')
  assert.ok(!p.cue() && !p.button('Ask again'))
}

// What the player is asked to do must agree with what the page listens for.
const examples = {
  'd-beat': [/snare on 2 and 4.*kick on 1.*“and” of 2.*“and” of 3/, [1, 3]],
  'double-kick': [/snare on 2 and 4.*two kicks for every hi-hat/, [1, 3]],
  'half-time': [/snare on 2 and 4.*only on 3.*Double-time would/, [1, 3, 6]],
  'odd-metre': [/seven downstrokes.*1, 3 and 5/, [0, 1, 2, 3, 4, 5, 6]],
  beat: [/foot.*four clicks.*downstroke on each tap.*upstroke between/],
  'compound-metre': [/three strums per foot tap.*Four taps.*12\/8/],
  'eighth-note': [/down on each number.*up on each “and”/],
  'straight-eighths': [/halfway between clicks.*Swung/],
  swing: [/long, short.*late upstroke.*Straight/],
  shuffle: [/leave “trip” empty.*up on “let”/]
}
for (const [term, [cue, beats]] of Object.entries(examples)) {
  const p = page({ term })
  assert.match(p.cue(), cue, term)
  if (!beats) continue
  const targets = () => p.piece.shape().places
  assert.deepEqual(targets().map(s => s.beat), beats)
  if (term === 'odd-metre') {
    assert.ok(targets().every(s => s.hit.dir === 'down'))
    assert.deepEqual(targets().filter(s => s.kind === 'Accent').map(s => s.beat), [0, 2, 4])
  } else {
    p.press('stchop')
    assert.deepEqual(targets().map(s => s.beat), beats)
    assert.ok(targets().every(s => s.kind === 'Mute'))
  }
}

for (const [term, strokes] of [['beat', 2], ['compound-metre', 3]]) {
  const { places, click } = page({ term }).piece.shape()
  assert.equal(click.slots.filter(s => s.hit).length, 4)
  assert.deepEqual(places.map(s => s.beat), Array.from({ length: 4 * strokes }, (_, i) => i / strokes))
}

// Four clicks. The player still has eight beats to keep.
const gap = page({ term: 'gap-click' })
const pulse = [0, 1, 2, 3, 4, 5, 6, 7]
const taps = [0, 1, 2].flatMap(round => pulse.map(b => ({ round, b })))
const targets = () => gap.piece.shape().places.map(s => s.beat)
const steady = () => assert.equal(gap.play(taps).words, 'Your time is very steady.')
assert.deepEqual(targets(), pulse)
for (const seen of [true, false]) {
  const p = page({ term: 'gap-click', seen })
  const { plan } = p.play(taps)
  assert.equal(plan.events.length, 4)
  assert.ok(plan.events.every(e => e.inst === 'click' && e.t < plan.barSec))
  assert.equal(plan.length, plan.barSec * 2)
}
steady()
gap.press('isp+')
steady()
assert.match(gap.play(taps.filter(m => m.b !== 6)).words, /tap on 3 in bar 2 keeps going missing/)
assert.ok(!gap.button('Work on that spot'), 'a silent cut has no pulse to follow')
gap.press('stchop')
assert.deepEqual(targets(), [0, 1, 2, 3])
assert.match(gap.hint(), /rest through the second/)
gap.press('ststrokes')
gap.editClick(6)
assert.deepEqual(targets(), [0, 1, 2, 3, 6])
gap.press('iback')
steady()
// Plant the old error, limiting the response to the four sounded beats.
gap.piece.shape().places = gap.piece.shape().places.filter(s => s.hit)
assert.throws(steady, assert.AssertionError)

const tempo = page({ term: 'tempo' })
for (let i = 0; i < 15; i++) tempo.press('isp+')
assert.match(tempo.cue(), /120 beats per minute.*half a second.*Try 60/)
tempo.press('Ask again')
assert.match(tempo.cue(), /At 120 beats per minute/)
assert.equal(tempo.play().plan.secPerBeat, .5)
tempo.press('isp-')
assert.match(tempo.cue(), /At 116 beats per minute/)
tempo.press('Show me')
assert.match(tempo.cue(), /about 0\.52 seconds/)

const swing = page({ term: 'swing' })
swing.press('ifl0')
assert.ok(!swing.cue() && !swing.button('Ask again'))
swing.press('iback')
assert.match(swing.cue(), examples.swing[0])
swing.press('ichange')
assert.ok(!swing.cue() && !swing.button('Ask again'))
const ear = page({ id: 'r:ear' })
assert.ok(ear.button('Show me') && !ear.button('Ask again') && !ear.button('ststrokes'))
const doc = all[0].doc
for (const o of [{ id: 'r:mine', doc }, { id: 'lesson-rhythm', doc }, { song: { doc: () => doc, sections: ['A'] } }]) {
  const p = page(o)
  assert.ok(p.button('ststrokes') && !p.button('Ask again') && !p.button('Show me'))
}

// Feed two plausible but untrue directions into the actual first paragraph.
for (const [term, from, to] of [['d-beat', 'snare', 'kick'], ['odd-metre', '1, 3 and 5', '1, 4 and 6']]) {
  const e = all.find(r => r.id === term), old = e.answer
  e.answer = old.replace(from, to)
  try {
    assert.throws(() => assert.match(page({ term }).cue(), examples[term][0]), assert.AssertionError)
  } finally { e.answer = old }
}
console.log(all.length + ' worked rhythms, guesses, returns, edits, ear and practice routes. Tempo and silent taps checked. Two false cues and a missing target bar rejected.')
