import { review } from './review.js'

// Only the first few branches are in view. Pick useful first steps at
// junctions, then follow the glossary’s order. Every branch stays in reach.
const first = {
  pitch: ['semitone', 'unison', 'bend'],
  beat: ['bar', 'subdivision', 'tempo'],
  chord: ['root', 'chord-tone', 'chord-progression'],
  interval: ['third', 'fifth', 'interval-quality'],
  'perfect-fifth': ['power-chord', 'circle-of-fifths', 'root-fifth'],
  'major-scale': ['natural-minor', 'major-pentatonic', 'mixolydian'],
  'chord-progression': ['voice-leading', 'cadence', 'pedal-point'],
}
export function mapOf(terms, decisions = review) {
  const ids = Object.keys(terms)
  const map = Object.fromEntries(ids.map(id => [id, {
    before: [...(terms[id].b || [])], after: [], beside: [], reasons: {}
  }]))
  for (const id of ids) {
    const row = map[id]
    for (const edit of decisions[id] || []) {
      const split = edit.indexOf(' '), target = edit.slice(1, split)
      if (edit[0] === '-') row.before = row.before.filter(t => t !== target)
      if (edit[0] === '+') row.before.push(target)
      if (edit[0] === '+' || edit[0] === '=') row.reasons[target] = edit.slice(split + 1)
    }
    for (const target of row.before) map[target].after.push(id)
    for (const target of terms[id].r || []) map[target].beside.push(id)
  }
  for (const id of ids) {
    const row = map[id], preferred = first[id] || []
    row.after = [...preferred.filter(t => row.after.includes(t)), ...row.after.filter(t => !preferred.includes(t))]
    const separate = new Set([id, ...row.before, ...row.after])
    row.beside = [...new Set([...(terms[id].r || []), ...row.beside])].filter(t => !separate.has(t))
  }
  return map
}
