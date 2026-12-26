// Synthetic chart boundaries, independent of input detection. Exercise
// both simultaneous and streamed delivery. Does each player's actual last
// attack agree with the chord a frame-rounded event was supposed to hear?
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { session } from '../../../../tools/sound_audit.mjs'
import { Song } from '../../../../src/ensemble/song.mjs'
import { T, parseKey } from '../../../../src/ensemble/theory.mjs'
import { Fluent } from '../../../../src/ensemble/fluent/fluent.mjs'
import engines from '../../tools/engines.cjs'
import { midi } from '../reasons.js'
import { write, writer } from './answer.js'
import { part } from './part.js'

const { band, tracks } = await session()
const { model, kit, 'call-answer/music': music } = await engines.load('model','call-answer/music')
const instruments = ['piano','ep','sax']
const network = new Fluent(readFileSync(new URL('../../../../src/ensemble/fluent/fluent.bin',import.meta.url)))
const heard = ['A3','B3','C4'].map((n,i) => ({n,len:[.32,.35,.50][i],v:[.8,.75,.76][i]}))
const basis = [60,62,64,65]
const results = { songs:tracks.length, changes:0, distinct:0, shared:0, scaleReplies:0, compared:0, altered:0 }

function segment(doc) {
  const { chart } = new Song(doc)
  return { bpm:doc.bpm, zero:10968, lead:.12, end:chart.len, bars:chart.bars, start:0 }
}

function trial(doc,seg,start,hand,change) {
  const entry = {k:'reply',chose:'completion',heard,said:'C4 D4 E4 F4',at:start*T,room:[start*T,(start+4)*T]}
  const rate = 60/seg.bpm*48000
  const received = basis.map((m,i) => ({m, ch:'lead',d:Math.round((i===3 ? .95 : .45)*rate),
    f:seg.zero+Math.round((start+i*.5)*rate+seg.lead*48000)}))
  const ends = new Set()
  for (const instrument of instruments) {
    const params = { instrument,key:parseKey(doc.key),style:doc.style,meter:doc.meter,
      scale:hand?.scale,name:hand?.name,target:hand?.changed ? hand.target : null }
    const candidate = f => write({...params,seg,entry,basis,received,model:f})
    const answer = candidate(null)
    const last = answer.slots.at(-1)
    assert.deepEqual(answer.decision.said.split(' ').map(midi),answer.line)
    assert.ok(answer.line.every((m,i) => answer.slots[i].allowed.has(m%12)))
    if (change) assert.equal(last.c.sym,change.sym)
    assert.ok(last.c.pcs.has(answer.line.at(-1)%12))
    if (hand) {
      results.scaleReplies++
      const withData = candidate(network)
      assert.ok(withData.line.every(m => hand.scale.has(m%12)))
      assert.ok(last.c.pcs.has(withData.line.at(-1)%12))
      if (withData.decision.learned) {
        results.compared++
        if (withData.line.join() !== answer.line.join()) results.altered++
      }
    }
    const events = []
    const live = part({segs:[seg],off:125},instrument,
      {play(n){events.push(n);return n.t}},doc.style,writer(params))
    const notes = received.flatMap(n => live.reply({tag:'one',notes:[n]},entry))
    assert.deepEqual(notes.map(n => n.f),received.map(n => n.f))
    assert.deepEqual(notes.map(n => n.m),live.pitches)
    if (hand) assert.ok(events.every(n => hand.scale.has(n.m%12)))
    const end = notes.at(-1).m%12
    assert.ok(last.c.pcs.has(end))
    if (instrument !== 'ep') ends.add(end)
    if (ends.size === 1 && instrument === 'sax' && change) {
      const common = [...last.c.pcs].filter(pc => last.next.pcs?.has(pc))
      assert.deepEqual(common,[end])
    }
  }
  if (change) {
    results.changes++
    if (ends.size === 2) results.distinct++
    else results.shared++
  }
}

for (const track of tracks) {
  const form = band.buildTrackV2Song(track,{keepKey:true})
  const {doc} = music.backing({tempo:form.tempo},form), seg = segment(doc)
  const changes = seg.bars.flatMap(b => b.chords.map(c => ({...c,at:b.at+c.t})))
  for (const [i,c] of changes.entries()) if (i && c.sym !== changes[i-1].sym)
    trial(doc,seg,c.at/T-1.5,null,c)
}
for (const tonic of ['D','Fs','Bb']) for (const {id:scale} of [...kit.SCALES,...kit.MODES]) {
  const state = model.clean({tonic,scale,tempo:92})
  const {doc} = music.backing(state), seg = segment(doc)
  for (const b of seg.bars) trial(doc,seg,b.at/T,music.hand(state))
}
console.log(results)
assert.ok(results.changes >= 3030 && results.scaleReplies >= 1188)
assert.ok(results.altered > 0 && results.altered < results.compared)
