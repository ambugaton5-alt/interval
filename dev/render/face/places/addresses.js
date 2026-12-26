// Older Lenses paths use zero-based session and demo numbers. Practice
// levels start at one. Leave the Library's unrelated E01 etc. alone.
const lessons = new Map([
  ['lens.E01', 'name'], ['lens.E02', 'same'], ['lens.E03', 'octave'], ['lens.E16', 'tuning'],
  ['lens.P01.1', 'same'], ['lens.P01.3', 'name'], ['lens.P01.4', 'octave'],
  ['lens.P05.1', 'tuning'], ['lens.P05.3', 'tuning'] // E02 with a Drop D setup
])
const finder = ['name', 'name', 'name', 'same', 'octave', 'name']

export function address(head, a, b, q) {
  if (['fretboard', 'neck', 'fb'].includes(head) && !b) {
    if (a === 'explain' || a === 'lenses') {
      if (q.get('demo') === 'D01') return { kind: q.get('step') === '4' ? 'octave' : 'same' }
      if (a === 'lenses' && !q.has('demo') && q.get('lens') === 'same') return { kind: 'same' }
    }
    return null
  }
  if (head !== 'practice' && head !== 'tools') return null
  const id = a === 'area' || a === 'exercises' ? b : b ? null : a
  if (id === 'find-note') {
    const level = Number(q.get('level') ?? 1)
    if (Number.isInteger(level) && level >= 1 && level <= finder.length) return { kind: finder[level - 1], level }
  }
  return lessons.has(id) ? { kind: lessons.get(id) } : null
}
