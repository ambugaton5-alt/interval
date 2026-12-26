// node dev/render/face/line/path.test.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import engines from '../tools/engines.cjs'
const { model, songs, kit } = await engines.load('model', 'songs')
const { chord } = await import('../homes/theory.js')
const { choose, harmony, path, places } = await import('./path.js')
const { tracks } = JSON.parse(readFileSync(new URL('../../../../tracks-v2.json', import.meta.url)))
const standard = model.instrument(model.clean({}))
const g = { s:5, f:3, midi:67 }
const form = (...names) => names.map((name, i) => ({ i, name, c:harmony(kit.makeKey('G','major'), name) }))
const demo = form('Em','C','G','D')
const held = path(standard, demo, g, false)
assert.deepEqual(held.map(x => x.number), ['♭3','5','1','4'])
assert.deepEqual(held.map(x => x.hit), [true,true,true,false])
assert.ok(held.every(x => !x.changed && x.p.s === 5 && x.p.f === 3))
const move = path(standard, demo, g, true)
assert.deepEqual(move.map(x => x.changed), [false,false,false,true])
assert.deepEqual(move[3].p, { s:5, f:2, midi:66 })
assert.equal(move[3].number, '3')
assert.deepEqual(path(standard, [], g, true), [])
assert.equal(path(standard, form('E7♯9'), g, false)[0].number,'♯9')
assert.equal(path(standard, form('Dmaj7♯11'), {s:5,f:4,midi:68}, false)[0].number, '♯11')
assert.equal(path(standard, form('G/A'), {s:1,f:0,midi:45}, false)[0].hit, false)

function neck(it) {
  const frets = []
  for (let s=0; s<it.n; s++) for (let f=Math.max(it.capo,it.starts[s]); f<=it.frets; f++)
    frets.push({s, f, midi:it.midi[s]+f})
  return frets
}
const rigs = IntervalInstruments.TUNINGS.flatMap(({instrument,id}) => [0,5,9].map(capo =>
  model.instrument(model.clean({inst:instrument,tuning:id,capo}))))
for (const it of rigs) for (let pc=0; pc<12; pc++) {
  const options = neck(it).filter(p => p.midi%12 === pc)
  assert.deepEqual(places(it,pc), options)
  assert.ok(options.some(p => p.f === choose(it,pc).f && p.s === choose(it,pc).s))
}

// Read independently from the printed name. Short symbols lose the sharp
// eleventh. Matching a slash bass alone does not land on a chord tone.
let charts = 0, notes = 0, outside = 0
for (const track of tracks) for (const tonic of [track.key.tonic,...'C Db D Eb E F F# G Ab A Bb B'.split(' ')]) {
  const chart = songs.read({...track,key:{...track.key,tonic}})
  const key = kit.makeKey(chart.key.tonic, chart.key.scale)
  const events = chart.sections.flatMap(x => x.bars.flat()).map(({name},i) => ({i, name, c:harmony(key,name)}))
  const it = tonic === track.key.tonic ? standard : rigs[charts%rigs.length]
  const frets = neck(it), start = charts%events.length, seed = frets[charts%frets.length]
  const line = path(it, events, seed, true, start)
  if (process.argv.includes('--fault') && !charts) line[start].p = {...line[start].p, f:it.frets+1}
  let prev = seed
  for (let step=0; step<events.length; step++) {
    const i = (start+step)%events.length, {p, c, hit, number, changed} = line[i]
    const written = chord(events[i].name)
    assert.equal(line[i].i,i)
    assert.deepEqual(new Set(c.tones.filter(t=>!t.guest).map(t=>t.pc)),new Set(written.tones))
    assert.ok(hit && written.tones.includes(p.midi%12), 'not a chord tone')
    assert.ok(p.f>=Math.max(it.capo,it.starts[p.s]) && p.f<=it.frets, 'unplayable fret')
    assert.equal(p.midi,it.midi[p.s]+p.f)
    assert.match(number, /\d/)
    assert.equal(changed, prev.s!==p.s || prev.f!==p.f)
    const options = frets.filter(q => written.tones.includes(q.midi%12))
    const shortest = Math.min(...options.map(q => Math.abs(q.midi-prev.midi)))
    assert.equal(Math.abs(p.midi-prev.midi),shortest)
    if (!shortest) assert.deepEqual(p,prev)
    if (options.some(q=>q.s===prev.s && Math.abs(q.midi-prev.midi)===shortest)) assert.equal(p.s,prev.s)
    if (written.tones.some(pc=>!key.has(pc))) outside++
    prev=p
    notes++
  }
  charts++
}
assert.ok(outside > 0)
console.log(tracks.length+' songs, '+charts+' charts, '+notes+' nearest landings, '+outside+' chords outside the key. Hold, Move and '+rigs.length+' tuning/capo combinations passed.')
