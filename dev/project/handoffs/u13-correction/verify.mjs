// Run from the Interval root:  node dev/project/handoffs/u13-correction/verify.mjs [--preview] [--builder]
// Read-only by default. Both flags write only into a new temporary copy.
//   --preview  overlays the two items on a copy of the layer, rebuilds the app there, and prints the path.
//   --builder  stages the two files in a copy and runs the real corpus builder there (needs the merging
//              builder from 7869c80 or later), then proves nothing else in the layer moved.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {parseCorpusMarkdown} from '../../../corpus/markdown.mjs'
import {validateParsedItem, buildStagedCorpus} from '../../../corpus/store.mjs'
import {analyzeVoicing} from '../../../corpus/theory.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../../../..')
const read = p => fs.readFileSync(p, 'utf8')
const json = p => JSON.parse(read(p))
// The two sources live in corpus staging since they were built into the library on 11 Dec 2026.
const src = path.join(root, 'dev/corpus/src')
const files = ['examples/u13-bells.md', 'readings/u13.md']
const items = files.map(f => parseCorpusMarkdown(read(path.join(src, f)), {filePath: f, root}))
const [fig, lesson] = items
const ex = fig.example

// 1 · The toolkit's own validation (voice rules, pitch maths, routes), with the two files linked.
assert.equal(ex.id, 'u13-bells')
assert.equal(lesson.reading.id, 'u13')
for (const item of items) {
  const res = validateParsedItem(item, {root, extraExamples: [ex.id], extraReadings: ['u13']})
  assert.ok(res.ok, res.errors.join('\n'))
  console.log(res.id, res.wordCount || '', ...res.warnings)
}

// 2 · Structure: sound before explanation, one check, the figure wired to its example.
const blocks = lesson.reading.blocks
const firstSound = blocks.findIndex(b => b.t === 'tool' || b.t === 'fig' || b.t === 'figure' || b.example)
const text = b => String(b.html || b.text || b.md || '').replace(/<[^>]+>/g, ' ')
const wordsBefore = blocks.slice(0, firstSound).map(text).join(' ').split(/\s+/).filter(Boolean).length
assert.ok(firstSound >= 0 && wordsBefore <= 60, `words before the first sound: ${wordsBefore}`)
assert.equal(blocks.filter(b => b.t === 'check').length, 1)
assert.ok(blocks.some(b => b.example === ex.id), 'figure block points at u13-bells')
const source = read(path.join(src, 'readings/u13.md'))
assert.ok(!/[—!]/.test(source.replace(/^---[\s\S]*?---/, '')), 'no em dashes or exclamation marks in the body')

// 3 · Every fret group written in the prose and the table, checked for the chord it claims.
const HIGH = 'ukuleleHighG'
const notes = frets => {
  const contacts = frets.map((f, i) => [frets.length === 4 ? 4 - i : 3 - i, f])
  const r = analyzeVoicing({contacts, tuning: HIGH}, root)
  assert.ok(r.ok, JSON.stringify(frets))
  return r.notes.map(n => n.midi)
}
const pcs = frets => [...new Set(notes(frets).map(m => m % 12))].sort((a, b) => a - b)
const MAJOR = r => [r, (r + 4) % 12, (r + 7) % 12].sort((a, b) => a - b)
const C = 0, D = 2, F = 5, G = 7, A = 9
const table = [
  // family, C major grip, open parent, parent root, frets moved, strings carrying C (4..1)
  ['C', [0, 0, 0, 3], [0, 0, 0, 3], C, 0, [3, 1]],
  ['A', [5, 4, 3, 3], [2, 1, 0, 0], A, 3, [4, 1]],
  ['G', [5, 7, 8, 7], [0, 2, 3, 2], G, 5, [4, 2]],
  ['F', [9, 7, 8, 7], [2, 0, 1, 0], F, 7, [2]],
  ['D', [12, 12, 12, 10], [2, 2, 2, 0], D, 10, [3]],
]
const spaced = a => '`' + a.join(' ') + '`'
for (const [family, grip, parent, parentRoot, up, rootStrings] of table) {
  assert.deepEqual(pcs(grip), MAJOR(C), `${family} family grip is C major`)
  assert.deepEqual(pcs(parent), MAJOR(parentRoot), `open ${family} is ${family} major`)
  assert.deepEqual(parent.map(f => f + up), grip, `${family}: parent + ${up} frets`)
  const onC = notes(grip).map((m, i) => (m % 12 === 0 ? 4 - i : 0)).filter(Boolean).sort((a, b) => b - a)
  assert.deepEqual(onC, rootStrings, `${family}: strings carrying C`)
  assert.ok(source.includes(spaced(grip)), `${family} grip ${spaced(grip)} is the one printed`)
}
assert.deepEqual(pcs([12, 12, 10]), MAJOR(C), 'fret 12 grip without string 4 is still C major')
assert.deepEqual(pcs([4, 2, 3, 2]), MAJOR(G), 'transfer task: 4 2 3 2 is G major')
assert.deepEqual(pcs([6, 4, 5, 4]), MAJOR(A), 'transfer task: 6 4 5 4 is A major')
// The two grips the live lesson printed in error stay wrong.
assert.notDeepEqual(pcs([9, 9, 8, 10]), MAJOR(C))
assert.notDeepEqual(pcs([9, 8, 8, 7]), MAJOR(C))
// Shared notes the prose names between neighbouring grips.
assert.equal(table[0][1][3], table[1][1][3]); assert.equal(table[1][1][0], table[2][1][0])
assert.deepEqual(table[2][1].slice(1), table[3][1].slice(1))

// 4 · The figure: both routes are the C major scale; the second really overlaps where the prose says.
assert.equal(ex.variants.length, 2, 'high G only: no generated registers')
const scale = [60, 62, 64, 65, 67, 69, 71, 72]
for (const v of ex.variants) assert.deepEqual(v.score.map(e => e.midi), scale, v.id)
const [plain, bells] = ex.variants
const rings = v => v.score.slice(0, -1).map((e, i) => e.at + e.length > v.score[i + 1].at)
assert.ok(rings(plain).every(x => !x), 'plain route: no note overlaps the next')
assert.deepEqual(rings(bells).slice(3), [true, true, true, true], 'F, G, A and B each ring into the next note')
assert.deepEqual(bells.score.slice(4).map(e => e.contact.string), [4, 1, 4, 1])
console.log('PASS · 2 linked files, 5 C major grips, 5 open parents, 2 transfer grips, 2 negative controls, 16 events')

if (process.argv.includes('--preview')) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'interval-u13-'))
  console.log('Preview directory', out)
  const layer = 'dev/content/layers/corpus.json'
  const original = json(path.join(root, layer))
  const idx = json(path.join(root, 'content.json'))
  const before = json(path.join(root, 'content-text.json'))
  assert.ok(original.readings.some(r => r.id === 'u13'), 'u13 lives in the layer')
  const copy = (a, b = a) => fs.cpSync(path.join(root, a), path.join(out, b), {recursive: true, filter: f => !fs.lstatSync(f).isSymbolicLink()})
  for (const f of ['dev/content', 'dev/src', 'dev/tools/build_node.mjs', 'dev/tools/serve.mjs', 'fonts', 'paper']) copy(f)
  for (const f of fs.readdirSync(path.join(root, 'dev/corpus'))) if (f.endsWith('.mjs')) copy('dev/corpus/' + f)
  for (const f of fs.readdirSync(root)) if (/^[a-z0-9-]+\.(js|json|html|css|svg|webmanifest)$/i.test(f)) copy(f)
  const node = (...args) => execFileSync(process.execPath, args, {cwd: out, stdio: 'inherit', env: {...process.env, npm_config_offline: 'true'}})
  // Overlay exactly two objects on a copy of the layer.
  const merged = {...original,
    readings: original.readings.map(r => (r.id === 'u13' ? lesson.reading : r)),
    examples: {...(original.examples || {}), [ex.id]: ex}}
  fs.writeFileSync(path.join(out, layer), JSON.stringify(merged, null, 2) + '\n')
  node('dev/tools/build_node.mjs', 'build')
  node('dev/tools/build_node.mjs', 'check')
  const after = json(path.join(out, 'content.json')), bodies = json(path.join(out, 'content-text.json'))
  const strip = list => list.filter(r => r.id !== 'u13')
  assert.deepEqual(strip(after.readings), strip(idx.readings), 'every other reading index entry is unchanged')
  assert.equal(after.readings.length, idx.readings.length)
  assert.deepEqual(after.collections, idx.collections, 'paths and shelves are unchanged')
  assert.deepEqual(bodies.bodies.u13.blocks, JSON.parse(JSON.stringify(lesson.reading.blocks)))
  assert.deepEqual(bodies.examples[ex.id], JSON.parse(JSON.stringify(ex)))
  for (const b of [bodies, before]) { delete b.bodies.u13; delete b.examples[ex.id] }
  assert.deepEqual(bodies, before, 'every other body and example is unchanged')
  assert.deepEqual(json(path.join(root, layer)), original, 'the working checkout was not touched')
  console.log('PASS ·', idx.readings.length - 1, 'other readings, all other bodies, examples and collections equal. Preview only.')
}

if (process.argv.includes('--builder')) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'interval-u13-builder-'))
  try {
    const layer = 'dev/content/layers/corpus.json'
    const copy = (a, b = a) => fs.cpSync(path.join(root, a), path.join(out, b), {recursive: true})
    for (const f of ['dev/content', 'dev/src', 'dev/tools/build_node.mjs', 'partner.js', 'content.json', 'content-text.json']) copy(f)
    for (const f of fs.readdirSync(path.join(root, 'dev/corpus'))) if (f.endsWith('.mjs')) copy('dev/corpus/' + f)
    for (const f of files) copy('dev/corpus/src/' + f)
    const before = json(path.join(root, layer))
    const dry = buildStagedCorpus({root: out, runAppBuild: false, dryRun: true})
    assert.ok(dry.ok, (dry.errors || []).join('\n'))
    assert.deepEqual(json(path.join(out, layer)), before, 'a dry run writes nothing')
    const res = buildStagedCorpus({root: out, runAppBuild: false})
    assert.ok(res.ok, (res.errors || []).join('\n'))
    const after = json(path.join(out, layer))
    assert.deepEqual(after.patches, before.patches, `all ${before.patches.length} patches kept`)
    assert.deepEqual(after.collections, before.collections, 'paths kept')
    assert.deepEqual(after.readings.map(r => r.id), before.readings.map(r => r.id), 'same readings, same order')
    for (const r of before.readings) if (r.id !== 'u13') assert.deepEqual(after.readings.find(x => x.id === r.id), r, r.id + ' unchanged')
    assert.deepEqual(after.readings.find(r => r.id === 'u13').blocks, JSON.parse(JSON.stringify(lesson.reading.blocks)), 'u13 is the corrected lesson')
    const added = Object.keys(after.examples || {}).filter(k => !(before.examples || {})[k])
    assert.ok(added.length === 0 ? !!(before.examples || {})[ex.id] : added.join() === ex.id, 'the only new example is u13-bells')
    assert.deepEqual(after.examples[ex.id], JSON.parse(JSON.stringify(ex)))
    const again = buildStagedCorpus({root: out, runAppBuild: false})
    assert.ok(again.ok); assert.deepEqual(json(path.join(out, layer)), after, 'building twice changes nothing')
    assert.deepEqual(json(path.join(root, layer)), before, 'the working checkout was not touched')
    console.log(`PASS · real builder in a copy: u13 and its figure are the staged ones, ${before.patches.length} patches, ${before.collections.length} paths and ${before.readings.length - 1} other layer readings identical; second build is a no-op`)
  } finally { fs.rmSync(out, {recursive: true, force: true}) }
}
