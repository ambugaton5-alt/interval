// The page's public address reader against the old exercise lists and the
// Library's actual links. No personal progress or browser profile.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import engines from '../tools/engines.cjs'

const read = name => readFileSync(new URL('../../../../' + name, import.meta.url), 'utf8')
const {addresses: {place}} = await engines.load('addresses')
const eq = assert.deepEqual
const expected = new Map()
const idea = (kind, level) => ({go:'idea', id:'places', route:level ? {kind,level} : {kind}})

// Read the old renderer’s own six question types, including the two
// distinct levels called "all". The old clock becomes an untimed search.
const host = {window:{addEventListener(){}}, document:{getElementById:()=>true,addEventListener(){}}, addEventListener(){}}
runInNewContext(read('practice.js'), host)
const old = host.window.IVPR3({daily:{memory:()=>({listen:{}})}})
const find = old.LV['find-note']
eq(Array.from(find, x => x.qc), ['name', 'all', 'all', 'unison', 'octave', 'clock'])
const kinds = {name:'name', all:'name', clock:'name', unison:'same', octave:'octave'}
const prefixes = ['practice','tools'].flatMap(head => ['', 'exercises/', 'area/'].map(path => '#/' + head + '/' + path))
for (const prefix of prefixes) {
  const href = prefix + 'find-note'
  expected.set(href, idea('name', 1))
  find.forEach(({qc}, i) => {
    for (const tail of ['', '&today=1', '&amp;course=geo&amp;step=1&amp;wait=1']) {
      expected.set(href + '?level=' + (i + 1) + tail, idea(kinds[qc], i + 1))
    }
  })
}

// These classic scripts join midway through content.js. Read only the
// definition of each engine, before the old UI begins.
const IL = {T:globalThis.IL.T}
for (const file of ['exercises', 'content']) {
  const source = read('dev/src/lenses/engine/' + file + '.js')
  const end = '})(IL);'
  runInNewContext(source.slice(0, source.indexOf(end) + end.length), {IL})
}
const exercises = {'Exact unison':'same', 'Octave relay':'octave', 'Name or find':'name', 'Repair the tuning':'tuning'}
const exercise = id => exercises[IL.Ex.byId[id].title]
let sessions = 0
for (const {id} of IL.Ex.list) {
  const kind = exercise(id)
  for (const prefix of prefixes) {
    const href = prefix + 'lens.' + id
    if (!kind) assert.notEqual(place(href)?.id, 'places', href)
    else for (const tail of ['', '?fresh=1&support=2', '?review=1&fresh=1']) expected.set(href + tail, idea(kind))
  }
}
for (const {id, sessions:rows} of IL.Content.PROGRAMS) {
  const href = '#/practice/lens.' + id
  assert.notEqual(place(href)?.id, 'places', href)
  rows.forEach(({ex, setup}, i) => {
    const path = href + '.' + i
    const kind = exercise(ex)
    if (!kind) return assert.notEqual(place(path)?.id, 'places', path)
    sessions++
    for (const tail of ['', '?fresh=1', '?skip=1&fresh=1']) expected.set(path + tail, idea(setup?.tuning ? 'tuning' : kind))
  })
}
eq(sessions, 5)
const demo = IL.Content.demo('D01')
eq(exercise(demo.follow), 'same')
for (const head of ['fretboard', 'fb', 'neck']) {
  for (const path of ['explain', 'lenses']) {
    const href = '#/' + head + '/' + path + '?demo=' + demo.id
    expected.set(href, idea('same'))
    demo.steps.forEach(({state}, i) => {
      expected.set(href + '&amp;step=' + i + '&from=library', idea(state.lens.opts.octaves ? 'octave' : 'same'))
    })
  }
}
expected.set('#/fretboard/lenses?lens=same', idea('same'))
expected.set('http://127.0.0.1/stage.html#/practice/lens%2EE02', idea('same'))
expected.set('#/practice/find-note?today=1&amp;level=5', idea('octave',5))

// A shared number is not enough. E02 in the Library is a different lesson.
for (const id of ['E01','E02','E03','E16']) {
  for (const base of ['library','lib']) expected.set('#/' + base + '/' + id + '?s=part', {go:'lesson',id,at:'part'})
}
for (const level of ['-1','0','1.5','7','six']) {
  expected.set('#/practice/find-note?level=' + level, {go:'panel',id:'practice',gone:'find-note'})
}
expected.set('#/fretboard/explain?demo=D02', {go:'idea',id:'seam'})
expected.set('#/fretboard/explain?demo=D06', {go:'idea',id:'moves'})
eq(place('#/fretboard/shapes?box=all&matches=1').item, 'match')
eq(place('#/practice/hear-interval?level=1').id, 'homes')
eq(place('#/practice/strum?level=1').id, 'r:eighth-note')

const urls = new Set()
for (const data of [JSON.parse(read('terms.json')).t, JSON.parse(read('content-text.json')).bodies]) {
  for (const [url] of JSON.stringify(data).matchAll(/#\/[^"\\<>\s]+/g)) urls.add(url)
}
const affected = [...urls].filter(url => place(url)?.id === 'places')
eq(affected.sort(), [1,3,4,5].map(i => '#/practice/find-note?level=' + i))
for (const [url, want] of expected) eq(place(url), want, url)

// Corrupt the result at the boundary with the stage, one link at a time.
let caught = 0
for (const [url, want] of expected) {
  const bad = place(url)
  if (bad.id !== 'places') bad.id = 'places'
  else if (bad.route.level) bad.route.level = bad.route.level % 6 + 1
  else bad.route.kind = bad.route.kind === 'same' ? 'octave' : 'same'
  assert.throws(() => eq(bad, want, url), {name:'AssertionError'})
  caught++
}
console.log(find.length, 'find-note levels,', sessions, 'guided sessions,', demo.steps.length, 'demo steps')
console.log(affected.length, 'of', urls.size, 'Library addresses now open places')
console.log(expected.size, 'routes checked,', caught, 'misdirected results caught')

// Alter the resolver itself in memory. Drive the mutated module through
// the public parser, keeping every other import and the old oracle intact.
const moduleURL = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
const resolver = read('dev/render/face/places/addresses.js')
const main = read('dev/render/face/addresses.js')
const mutations = [
  ["'lens.E02', 'same'", "'lens.E02', 'octave'"],
  ["'lens.P05.3', 'tuning'", "'lens.P05.3', 'name'"],
  ["get('step') === '4'", "get('step') === '5'"],
  ['finder[level - 1]', 'finder[level]']
]
for (const [from,to] of mutations) {
  assert.ok(resolver.includes(from), from)
  const changed = main.replace('./places/addresses.js', moduleURL(resolver.replace(from,to)))
    .replaceAll("from './", "from '" + new URL('../', import.meta.url).href)
  const mutant = await import(moduleURL(changed))
  assert.throws(() => {
    for (const [url,want] of expected) eq(mutant.place(url), want, url)
  }, {name:'AssertionError'})
}
console.log(mutations.length, 'resolver mutations caught')
