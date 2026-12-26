// Run with node dev/render/face/map/order.test.mjs. Start from the Library,
// apply only the edits, then ask each possible pair which way it connects.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {mapOf} from './order.js'
import {review} from './review.js'

const {t} = JSON.parse(readFileSync(new URL('../../../../terms.json', import.meta.url)))
const ids = Object.keys(t)
const theory = ids.filter(k => 'pitch rhythm intervals scales keys chords harmony melody form'.split(' ').includes(t[k].c))
const sorted = a => [...a].sort()
const eq = assert.deepEqual
const total = graph => ids.reduce((sum, k) => sum + graph[k].length, 0)
const original = Object.fromEntries(ids.map(k => [k, t[k].b ?? []]))
eq([ids.length, theory.length], [320, 224])

function checkLinks(k, links) {
  assert.ok(Array.isArray(links), k + ' missing list')
  eq(new Set(links).size, links.length, k + ' duplicate')
  for (const id of links) {
    assert.ok(Object.hasOwn(t, id), k + ' unknown ' + id)
    assert.notEqual(id, k, k + ' self link')
  }
}
for (const k of ids) checkLinks(k, t[k].r ?? [])

// Remove one whole generation at a time. Depth counts links, with a
// free-standing term at zero. Any remainder contains a cycle.
function measure(graph) {
  for (const k of ids) checkLinks(k, graph[k])
  const waiting = new Set(ids)
  const roots = ids.filter(k => !graph[k].length)
  let depth = -1
  while (waiting.size) {
    const ready = [...waiting].filter(k => graph[k].every(a => !waiting.has(a)))
    assert.ok(ready.length, 'cycle involving ' + [...waiting].join(', '))
    for (const k of ready) waiting.delete(k)
    depth++
  }
  return {links: total(graph), roots: roots.length, depth}
}

// A "=" and a "-" must account for every original edge exactly once.
// A "+" has to be genuinely new. A "0" explains an untouched root.
function revise(audit) {
  eq(sorted(Object.keys(audit)), sorted(ids), 'coverage')
  const next = structuredClone(original)
  let kept = 0, added = 0, removed = 0
  for (const k of ids) {
    const decisions = audit[k], accounted = []
    assert.ok(Array.isArray(decisions) && decisions.length, k + ' no decision')
    for (const entry of decisions) {
      assert.match(entry, /^(?:[=+-][a-z0-9-]+|0) \S[^\r\n]+\S$/u, k + ' missing decision or reason')
      const [op] = entry, id = entry.slice(1, entry.indexOf(' '))
      if (op === '0') {
        eq(decisions.length, 1, k + ' conflicting root')
      } else if (op === '+') {
        assert.ok(!original[k].includes(id), k + ' already present')
        next[k].push(id)
        added++
      } else {
        accounted.push(id)
        if (op === '-') {
          next[k] = next[k].filter(a => a !== id)
          removed++
        } else kept++
      }
    }
    eq(sorted(accounted), sorted(original[k]), k + ' original decisions')
    checkLinks(k, next[k])
  }
  return {next, kept, added, removed}
}

const baseline = measure(original)
eq(baseline, {links: 310, roots: 91, depth: 7})
const {next, kept, added, removed} = revise(review)
const revised = measure(next)
eq(kept + removed, baseline.links)
eq(kept + added, revised.links)
const gained = ids.filter(k => !original[k].length && next[k].length)
const released = ids.filter(k => original[k].length && !next[k].length)
eq(revised.roots, baseline.roots - gained.length + released.length)

const map = mapOf(structuredClone(t))
const related = (k, a) => t[k].r?.includes(a) || t[a].r?.includes(k)
eq(sorted(Object.keys(map)), sorted(ids), 'map coverage')
const expected = {}
for (const k of ids) {
  // No reverse index. Look up every other card in the source instead.
  const before = next[k]
  const after = ids.filter(a => next[a].includes(k))
  const beside = ids.filter(a => a !== k && related(k, a) && !before.includes(a) && !after.includes(a))
  expected[k] = {before, after, beside}
}
function checkRow(k, row) {
  for (const field of ['before', 'after', 'beside']) {
    checkLinks(k, row[field])
    eq(sorted(row[field]), sorted(expected[k][field]), k + ' ' + field)
  }
}
for (const k of ids) checkRow(k, map[k])

// Concrete distinctions, independent of what the review says.
eq(map.pitch.before, [])
eq(map.beat.before, [])
eq(sorted(map['power-chord'].before), ['perfect-fifth', 'root'])
assert.ok(map.polymetre.before.includes('metre'))
assert.ok(map.polyrhythm.before.includes('subdivision'))
assert.ok(map.polymetre.beside.includes('polyrhythm'))
assert.ok(map['compound-metre'].beside.includes('triplet'))
assert.ok(map['sixteenth-note'].after.includes('gallop'))
assert.ok(!map.gallop.before.includes('palm-muting'))
assert.ok(map['twelve-bar-blues'].before.includes('bar'))
assert.ok(!map['twelve-bar-blues'].before.includes('dominant-seventh'))

// A proposed removal turns a mutual "r" back into a side link. Repeat
// one reference and point another at itself to test what the real data lacks.
const trial = structuredClone(t)
trial.tempo.r.push('beat', 'tempo')
const changed = mapOf(trial, {...review, tempo: ['-beat Test a change of order.']})
eq(changed.tempo.before, [])
assert.ok(!changed.beat.after.includes('tempo'))
eq(sorted(changed.tempo.beside), sorted([...map.tempo.beside, 'beat']))
eq(sorted(changed.beat.beside), sorted([...map.beat.beside, 'tempo']))

// Corrupt copies only. Demand the intended failure, including when the
// missing edge points back from a card that never named this neighbour.
let caught = 0
function fault(run, message) {
  assert.throws(run, message)
  caught++
}
fault(() => revise({...review, tempo: ['0 No pulse.']}), /tempo original decisions/)
fault(() => revise({...review, tempo: ['=beat']}), /tempo missing decision or reason/)
fault(() => revise({...review, tempo: ['=beat Keep it.', '+beat Again.']}), /tempo already present/)
fault(() => revise({...review, beat: ['+missing Broken target.']}), /beat unknown missing/)
fault(() => measure({...next, beat: ['tempo']}), /cycle involving/)
fault(() => checkRow('pitch', {...map.pitch, beside: ['pitch']}), /pitch self link/)
fault(() => checkRow('tempo', {...map.tempo, before: ['beat', 'beat']}), /tempo duplicate/)
fault(() => checkRow('tempo', {...map.tempo, beside: [...map.tempo.beside, 'beat']}), /tempo beside/)
for (const k of ids) {
  for (const field of ['before', 'after', 'beside']) {
    const links = map[k][field]
    for (const missing of links) {
      const bad = {...map[k], [field]: links.filter(a => a !== missing)}
      fault(() => checkRow(k, bad), new RegExp(k + ' ' + field))
    }
  }
}
console.log(ids.length, 'terms,', theory.length, 'theory. Original', baseline, 'Revised', revised)
console.log(kept, 'kept,', removed, 'removed,', added, 'added.', gained.length, 'roots gained prerequisites,', released.length, 'became roots.')
console.log(ids.length ** 2, 'ordered pairs checked,', caught, 'planted faults caught.')
