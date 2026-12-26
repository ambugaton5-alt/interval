// node dev/render/face/line/voicings.test.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import engines from '../tools/engines.cjs'
const { model, songs, kit, 'view-chords':book } = await engines.load('model','songs','view-chords')
const { tracks } = JSON.parse(readFileSync(new URL('../../../../tracks-v2.json',import.meta.url)))
const names = new Set(tracks.flatMap(track => songs.read(track).sections.flatMap(section =>
  section.bars.flat().map(event => event.name))))
for (const name of ['Dmaj7♯11','Dmaj7#11','Dmaj7s11']) {
  const c = book.read(name)
  assert.ok(c, 'missing '+name)
  assert.deepEqual(c.tones.map(t => t.name), ['D','F♯','A','C♯','G♯'])
  assert.equal(c.tones.at(-1).role,'♯11')
}
const { withNote } = await import('./voicings.js')
// Optionally compare the shapes and fingerings that the song cards use
// against a clean checkout from before One note.
if (process.env.BEFORE) {
  const before = await import(pathToFileURL(process.env.BEFORE+'/dev/render/face/view-chords.js'))
  const tun = kit.tuningFor('guitar','standard')
  const symbols = new Set(tracks.flatMap(track => songs.read(track).sections.flatMap(section =>
    section.bars.flat().map(event => event.symbol))))
  const all = (b,s) => [b.bookOf(tun,b.read(s)),b.shapesOf(tun,b.read(s))]
  for (const s of symbols) assert.deepEqual(all(book,s),all(before,s))
  console.log(symbols.size+' song card symbols with identical books and shapes')
}
const counts = [0,0,0,0]
const rank = (notes,p) => !notes ? 0 : notes.some(n=>n.s===p.s && n.f===p.f) ? 3 :
  notes.some(n=>n.midi===p.midi) ? 2 : notes.some(n=>n.pc===p.midi%12) ? 1 : 0
for (const param of [{},{capo:3},{inst:'ukulele'},{inst:'banjo'},{inst:'bass'}]) {
  const st = model.clean(param), tun = kit.tuningFor(st.inst,st.tuning,st.capo)
  for (const symbol of !Object.keys(param).length ? names : ['G','Em','C','G/A','F♯m7','Dmaj7♯11']) {
    const ch = book.read(symbol), {fams} = book.bookOf(tun,ch)
    const options = [...fams.flatMap(f=>f.grips),...book.shapesOf(tun,ch).map(s=>s.grip)]
      .filter(g => ch.q.reqS.every(d=>g.notes.some(n=>n.pc===(d+ch.pc)%12)) &&
        (!ch.bass || Math.min(...g.notes.map(q=>q.midi))%12 === ch.bass.pc))
    const snapshot = JSON.stringify(options)
    for (const p of kit.places(tun)) {
      const actual = withNote(st,symbol,p), inside = ch.tones.some(t=>!t.guest && t.pc===p.pc)
      const best = inside ? Math.max(0,...options.map(g=>rank(g.notes,p))) : 0
      const got = best && process.argv.includes('--fault') ? null : actual
      assert.equal(rank(got,p),best,symbol+' lost best grip at '+p.s+'/'+p.f)
      if (!best) assert.equal(got,null)
      else {
        assert.ok(options.some(g=>g.notes===got))
        assert.ok(got.every(n=>ch.by.has(n.pc)))
        assert.ok(got.every(n=>n.f===kit.low(tun,n.s) || n.finger>=1 && n.finger<=4))
      }
      counts[best]++
    }
    assert.equal(JSON.stringify(options),snapshot)
  }
}
assert.ok(counts.every(n=>n>0))
console.log(names.size+' written chords. Same fret '+counts[3]+', same pitch '+counts[2]+', same note '+counts[1]+', no fitting chart '+counts[0]+'. Book grips unchanged.')
