// DETECTOR_DIR=/outside/git node long-jam.mjs
// Input: up.json and down.json, each with {sr, heard} from proof.cjs capture()
// on the pinned fake microphone fixtures. No playback, rendering or file output.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Transport } from '../../../src/ensemble/transport.mjs'
import engines from '../tools/engines.cjs'

const sr = 48000, minute = 60 * sr, end = 20 * minute, quiet = 16 * minute
const { DETECTOR_DIR } = process.env
assert.ok(DETECTOR_DIR, 'Set DETECTOR_DIR to the directory containing both Chrome detector traces.')
function trace(name, expected) {
  const { sr: rate, heard } = JSON.parse(readFileSync(join(DETECTOR_DIR, name + '.json'), 'utf8'))
  assert.equal(rate, sr)
  assert.deepEqual(heard.filter(e => e.k === 'pitch' && e.c >= .6).map(e => e.m), expected, name)
  assert.equal(heard[0].k, 'attack')
  for (const [i, e] of heard.entries()) {
    assert.ok(Number.isInteger(e.f) && Number.isInteger(e.seen) && e.seen >= e.f)
    if (i) assert.ok(e.seen >= heard[i - 1].seen)
  }
  return heard
}
const sources = [trace('up', [57, 59, 60]), trace('down', [55, 52, 48])]
// Slide across the beat and the section boundaries. Move each whole trace
// intact, including how late the detector discovered an attack or release.
const facts = [], releases = []
let turns = 0, id = 0
for (let start = 3 * sr; start < quiet - 8 * sr; start += 4710 * 48) {
  const take = sources[turns++ % sources.length], delta = start - take[0].f
  releases.push(take.findLast(e => e.k === 'release').f + delta)
  const ids = new Map()
  for (const e of take) {
    if (!ids.has(e.id)) ids.set(e.id, ++id)
    facts.push({ ...e, id: ids.get(e.id), f: e.f + delta, seen: e.seen + delta })
  }
}

const { model, 'call-answer/music': music } = await engines.load('model', 'call-answer/music')
const { doc } = music.backing(model.clean({ tonic: 'D', scale: 'dorian', tempo: 92 }))
const parts = new Set(), lines = new Map(), joins = [], band = [], lead = []
const recalledFrom = { you: 0, partner: 0 }
const transport = new Transport({
  post({ list = [] }) {
    for (const n of list) if (n.k === 'on') {
      assert.ok(Number.isFinite(n.f) && Number.isFinite(n.d) && Number.isFinite(n.v))
      if (n.ch === 'lead') lead.push(n.f)
      else band.push(n.f)
    }
  },
  tell(m) {
    if (m.k === 'segment') joins.push(m.pass)
    if (m.k !== 'reply') return
    if (!lines.has(m.tag)) lines.set(m.tag, [])
    lines.get(m.tag).push(...m.notes)
  }
})
transport.load(doc)
transport.setMode('short', true)
transport.play(0)
let cursor = 0, mostIdeas = 0, mostRuns = 0, mostNotes = 0, splitTurns = 0
let read = 0
const memory = transport.leg.ses.partner.memory
for (let frame = 0; frame <= end; frame += 480) {
  while (cursor < facts.length && facts[cursor].seen <= frame) transport.hear([facts[cursor++]])
  const before = transport.leg
  transport.advance(frame)
  const leg = transport.leg, { partner, ear, score } = leg.ses
  while (read < leg.ses.log.length) {
    const entry = leg.ses.log[read++]
    if (entry.k === 'reply' && entry.chose === 'recall') {
      const source = memory.items.find(item => item.id === entry.from)
      assert.ok(source && source.who in recalledFrom, 'no source for the recall')
      recalledFrom[source.who]++
    }
  }
  if (leg !== before) {
    const p = before.ses.plan
    if (p && p.i < p.notes.length) splitTurns++
    assert.equal(partner.memory, memory, 'motif memory disconnected at the loop')
  }
  const bar = score.tl.barAt(Math.max(0, transport.tick(leg, frame)))
  parts.add(leg.pass + '/' + bar.sec.i)
  mostIdeas = Math.max(mostIdeas, partner.memory.items.length)
  mostNotes = Math.max(mostNotes, ear.notes.length)
  for (const idea of partner.memory.items) mostRuns = Math.max(mostRuns, idea.runs.length)
  assert.ok(partner.said.length <= 8 && ear.starts.length <= 12 && ear.pauses.length <= 24)
}
const { log, ear, trust } = transport.leg.ses
const decisions = log.filter(e => e.k === 'reply')
const kinds = Object.create(null)
for (const e of decisions) kinds[e.chose] = (kinds[e.chose] || 0) + 1
const recalls = decisions.filter(e => e.chose === 'recall')
assert.equal(decisions.length, turns, 'a phrase was merged, split or lost')
const answered = releases.filter((_, i) => decisions[i].chose !== 'silence')
assert.equal(lines.size, answered.length, 'a chosen line never reached transport')
// Count only the pitches submitted for playback, including any second voice.
// Identical pitches can still have different rhythms, dynamics and bends.
const repeats = new Map(), gaps = []
let previous, adjacentRepeats = 0
for (const notes of lines.values()) {
  const line = notes.map(n => n.m).join(' ')
  repeats.set(line, (repeats.get(line) || 0) + 1)
  if (previous === line) adjacentRepeats++
  previous = line
  const first = Math.min(...notes.map(n => n.f))
  const release = answered[gaps.length]
  assert.equal(releases.findLast(f => f <= first), release, 'reply missed its turn')
  gaps.push(Math.round((first - release) / sr * 1000))
}
gaps.sort((a, b) => a - b)
band.sort((a, b) => a - b)
let maxBandGap = 0
for (let i = 1; i < band.length; i++) maxBandGap = Math.max(maxBandGap, band[i] - band[i - 1])
const quietLead = lead.filter(f => f >= quiet && f < end).length
const quietBand = band.filter(f => f >= quiet && f < end).length
const sections = parts.size
const uniquePasses = new Set(joins).size
console.log(JSON.stringify({ minutes: end / minute, turns, sections, passes: uniquePasses,
  decisions: decisions.length, kinds, submittedLines: lines.size, differentLines: repeats.size,
  mostCommonCounts: [...repeats.values()].sort((a, b) => b - a).slice(0, 3), adjacentRepeats,
  plannedGapMs: { min: gaps[0], median: gaps[gaps.length >> 1], max: gaps.at(-1) },
  longestBandGapMs: Math.round(maxBandGap / sr * 1000),
  recalledIdeas: new Set(recalls.map(r => r.from)).size, recalledFrom, splitTurns,
  mostIdeas, mostRuns, mostNotes, logEntries: log.length, trustEntries: trust.length,
  quietMinutes: (end - quiet) / minute, quietBand, quietLead }))
assert.equal(cursor, facts.length)
assert.equal(ear.open.size, 0)
assert.equal(splitTurns, 0, 'a loop cut off the reply')
assert.ok(mostIdeas <= 12 && mostRuns <= 8 && mostNotes <= 400)
assert.ok(uniquePasses > 1 && sections > uniquePasses)
assert.ok(recalls.length && recalls.every(r => r.from), 'no earlier idea recalled')
assert.ok(repeats.size > 2 && Object.keys(kinds).length > 2)
assert.equal(quietLead, 0, 'the partner entered after the guitar stopped')
assert.ok(maxBandGap < 2 * sr, 'the backing dropped out')
for (let start = 0; start < end; start += 10 * sr) {
  assert.ok(band.some(f => f >= start && f < start + 10 * sr), 'no backing at ' + start / sr + 's')
}
transport.stop()
