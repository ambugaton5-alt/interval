// Drive the page's own callbacks. The browser test checks the shared strip
// which turns "Ask again" into Guess first and moves Hear it to the front.
import assert from 'node:assert/strict'
import { load } from '../tools/engines.cjs'
import { all } from './all.js'
const { 'rhythm/page': { rhythms } } = await load('rhythm/page')

function page(o) {
  const el = (tag, props = {}, ...children) => ({ tag, ...props, children: children.flat(Infinity) })
  const feedback = [], make = rhythms({ el, store: {}, redraw() {} }, {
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
  return { piece, cue, button, press, feedback }
}

for (const { id, question, answer } of all) {
  const p = page({ term: id })
  assert.equal(p.cue(), answer, id)
  assert.ok(p.button('iplay') && p.button('ststrokes'))
  assert.ok(!p.button('ihad') && !p.button('inot') && !p.button('Show me'))
  assert.equal(p.piece.busy, false)
  assert.deepEqual(p.piece.selection, { seen: true, step: 'strokes' })
  p.press('Ask again')
  assert.equal(p.cue(), question)
  assert.ok(p.button('iplay') && !p.button('ststrokes'))
  assert.equal(p.piece.selection.seen, false)
  assert.equal(page({ term: id, seen: false }).cue(), question)
  p.press('Show me')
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
  beat: [/foot.*four clicks.*downstroke/],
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
console.log(all.length + ' worked rhythms, guesses, returns, edits, ear and practice routes. Two false cues rejected.')
