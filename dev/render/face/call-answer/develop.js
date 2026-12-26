import { chord } from '../../../src/ensemble/theory.mjs'
import { rhythm } from './reasons.js'

// A musician can ask to hear a line again after the band has answered.
// Remember only accepted pitches and their timing, for this sitting.
function phrase(notes, beat) {
  const line = []
  for (const n of notes) {
    const last = line.at(-1)
    if (!Number.isFinite(n.f) || !Number.isFinite(n.m)) continue
    if (last && (n.f <= last.f || (n.m === last.m && n.f - last.f < 3840))) continue
    line.push(n)
  }
  const tail = line.slice(-6)
  return tail.map(n => ({ m: n.m, at: (n.f - tail[0].f) / 48000 / beat, len: n.len, v: n.v }))
}

// Recognise a return even in another register. Two notes alone are too
// little evidence that the player is bringing back a particular idea.
function related(a, b) {
  if (Math.min(a.length, b.length) < 3) return false
  for (let i = 1; i < 3; i++) {
    const step = line => line[i].m - line[i-1].m
    const gap = line => line[i].at - line[i-1].at
    if (Math.sign(step(a)) !== Math.sign(step(b)) || Math.abs(step(a) - step(b)) > 2 ||
        Math.abs(gap(a) - gap(b)) > .125) return false
  }
  return true
}

export function conversationMemory() {
  let lines = [], last = null, returned = false
  return {
    clear() { lines = []; last = null; returned = false },
    hear(notes, beat) {
      const idea = phrase(notes, beat)
      if (idea.length < 2) {
        last = null
        returned = false
        return
      }
      last = idea
      lines = [...lines.slice(-7), idea]
      returned = false
    },
    request(beat) {
      if (!last) return { line: [] }
      // First follow the present gesture. On another invitation pick up a
      // figure the guitarist actually revisited, with the latest ending.
      const before = lines.slice(0, -1)
      const theme = returned && last.length >= 3 && before.findLast((line, i) =>
        !related(line, last) && before.slice(0, i).some(other => related(line, other)))
      const repeat = returned || before.some(line => related(line, last))
      const n = theme ? Math.min(last.length, theme.length) : last.length
      const base = theme ? theme.slice(0, n) : last
      const source = base.map(p => ({ ...p, f: Math.round(p.at * beat * 48000) }))
      const line = source.map(p => ({ ...p }))
      if (theme && n >= 3) {
        const end = last.at(-1)
        line[n-1].m = line[n-2].m + end.m - last.at(-2).m
        line[n-1].len = end.len
        line[n-1].v = end.v
      }
      returned = !returned
      return { line, source, earlier: !!theme, vary: repeat && !theme }
    }
  }
}

// Tick positions within a segment are written beats. Look up the actual
// harmony at the intended attack, including a change inside a measure.
export function harmonyAt(seg, tick) {
  const bars = seg.bars
  if (!bars?.length) return null
  if (seg.end > 0 && tick >= seg.end) tick %= seg.end
  const b = bars.findLast(b => b.at <= tick + .001) || bars[0]
  return b.chords.findLast(c => c.t <= tick - b.at + .001)?.sym ?? null
}

// A performed onset was rounded to a whole audio frame. Give a chord
// boundary the same half-frame tolerance, including on a loop.
export function performedChord(seg, beat) {
  return harmonyAt(seg, (beat + .5 / 48000 * seg.bpm / 60) * 1680)
}

// Choose an ending, then leave it alone. A common tone earns its place
// by lasting into a real chord change, even if the key does not change.

function tones(symbol) {
  return symbol ? (chord(symbol)?.tones || []).map(t => t.pc) : []
}

function ending(hand, notes, harmony, vary) {
  const end = notes.at(-1), previous = notes.at(-2)
  const sym = harmony?.(end.at)
  const pcs = tones(sym)
  const next = harmony?.(end.at + end.length + .25)
  const after = next !== sym ? tones(next) : []
  const inChord = n => pcs.includes(n.m % 12)
  const different = n => n.m !== end.m && n.m !== previous.m
  let choices = hand.reach.filter(inChord)
  // Over a scale the characteristic pitch must survive the variation.
  if (!choices.length) {
    if (!vary || !notes.slice(0, -1).some(p => p.m % 12 === hand.target)) return {}
    choices = hand.reach
  }
  const shared = choices.filter(n => after.includes(n.m % 12))
  if (shared.length) choices = shared
  const fresh = choices.filter(different)
  if (vary && fresh.length) choices = fresh
  // Keep the reach local. Prefer a small move away from the penultimate
  // note over re-striking it unless the repeated note is the common tone.
  const cost = p => Math.abs(p.m - end.m) + (p.m === previous.m && !shared.length ? 3 : 0) +
    Math.abs(p.f - previous.f) * .2
  const to = choices.reduce((best, p) => cost(p) < cost(best) ? p : best)
  Object.assign(end, to)
  if (shared.length) end.length += .35
  return { landed: inChord(end) ? sym : null, shared: shared.length ? [sym, next] : null }
}

export function develop(hand, idea, { again = false, harmony = null } = {}) {
  const { line, earlier, vary } = idea
  const notes = hand.call(line, again)
  const was = notes.at(-1).m
  const { landed, shared } = ending(hand, notes, harmony, vary)
  const last = hand.name(notes.at(-1).m)
  let hint = hand.hint
  if (shared) hint = 'Hold ' + last + ' from ' + shared[0] + ' into ' + shared[1] + '.'
  else if (earlier && notes.length >= 3) {
    // A fast figure may have opened up to fit the hand. Use the same
    // spacing check that is applied to a spontaneous reply.
    const attacks = notes.map(p => ({ f: Math.round(p.at * 48000) }))
    hint = rhythm(idea.source, attacks) ? 'An earlier rhythm comes back.' :
      'An earlier idea lands on ' + last + '.'
  }
  else if (landed) hint = 'Listen for ' + last + ' over ' + landed + '.'
  else if (was !== notes.at(-1).m) hint = 'Hear ' + hand.name(notes.at(-2).m) + ' lead to ' + last + '.'
  else if (line.length && notes.some(n => n.m % 12 === hand.target))
    hint = 'Listen for ' + hand.name(hand.target) + ' in your shape.'
  return { notes, hint }
}
