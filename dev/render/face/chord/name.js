// The intervals shared with One chord to the next. Unlike the player of
// three voices, this page keeps every sounding note, including the bass.
import { SET } from '../voices/near.js'

const pc = m => (m % 12 + 12) % 12
const letters = 'CDEFGAB'
const naturals = [0, 2, 4, 5, 7, 9, 11]
const accidental = ['𝄫','♭','','♯','𝄪']
const ordinary = ['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B']
const offset = ['R','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7']

// The letter comes first. The third of D♭ must be some kind of F.
function letterFor(pitch, rootName, degree) {
  const step = degree === 'R' ? 0 : Number(degree.match(/\d+/)[0]) - 1
  const i = (letters.indexOf(rootName[0]) + step) % 7
  const mark = accidental[pc(pitch - naturals[i] + 6) - 6 + 2]
  return mark == null ? null : letters[i] + mark
}

export function spell(pitch, tonic = 'C') {
  const root = naturals[letters.indexOf(tonic[0])] + (/[s#♯]/.test(tonic) ? 1 : /[b♭]/.test(tonic) ? -1 : 0)
  return letterFor(pitch, tonic, offset[pc(pitch - root)]) ?? ordinary[pc(pitch)]
}

// A seventh with its fifth omitted still has to contain the root, third
// and seventh. Never round a strange pitch set to the nearest familiar one.
const formulas = {
  ...SET, madd9:[0,3,7,2], '6/9':[0,4,7,9,2], 9:[0,4,7,10,2],
  maj9:[0,4,7,11,2], m9:[0,3,7,10,2], '7b9':[0,4,7,10,1], '7#5':[0,4,8,10]
}
const symbol = {dim:'°', aug:'+', dim7:'°7', m7b5:'m7♭5', mmaj7:'m(maj7)',
  madd9:'m(add9)', '7b9':'7♭9', '7#9':'7♯9', '7#5':'7♯5'}
const signature = notes => notes.reduce((mask,n) => mask | (1 << pc(n)),0)
const matches = new Map()
for (const [kind, steps] of Object.entries(formulas)) {
  function add(tones, omitted) {
    const id = signature(tones)
    if (!matches.has(id)) matches.set(id,[])
    matches.get(id).push({kind, omitted})
  }
  add(steps,false)
  if (steps.length >= 4 && steps.includes(7)) add(steps.filter(n => n!==7),true)
}

function degreeOf(d, kind) {
  if (d===1 && kind==='7b9') return '♭9'
  if (d===2 && kind?.includes('9')) return '9'
  if (d===3 && kind==='7#9') return '♯9'
  if (d===6 && kind) return '♭5'
  if (d===8 && kind) return '♯5'
  if (d===9 && kind==='dim7') return '𝄫7'
  return offset[d]
}

function describe(notes, tonic, bass, {root,kind,guest}) {
  const degrees = notes.map(n => guest && pc(n)===bass ? 'Bass' : degreeOf(pc(n-root),kind))
  const write = name => notes.map((n,i) => degrees[i]==='Bass' ? spell(n,tonic) : letterFor(n,name,degrees[i]))
  let base = spell(root,tonic), labels = write(base)
  if (labels.includes(null)) { base = ordinary[root]; labels = write(base) }
  const chord = base + (symbol[kind] ?? kind)
  const slash = bass===root ? '' : '/' + labels[notes.findIndex(n=>pc(n)===bass)]
  return {name:chord+slash, root, labels, degrees}
}

/** Read notes in the order supplied. Doublings affect the bass and voicing
 * but count just once for the formula. A suggested root is only a clue. */
export function identify(notes, suggested, tonic = 'C') {
  const hint = Number.isInteger(suggested) ? pc(suggested) : null
  const bass = pc(Math.min(...notes)), pitches = [...new Set(notes.map(pc))]
  const choices = []
  for (const root of pitches) {
    const mask = signature(pitches.map(n=>n-root))
    for (const match of matches.get(mask) ?? []) choices.push({...match,root})
  }
  // C6 and Am7 contain exactly the same four notes. Here the bass is the
  // useful tie-break. For ambiguous inversions keep the starting root.
  choices.sort((a,b) => Number(a.omitted)-Number(b.omitted) ||
    Number(b.root===bass)-Number(a.root===bass) ||
    Number(b.root===hint)-Number(a.root===hint))

  // A separate low note can sit outside a complete chord. Do not throw
  // away a note from inside the voicing to force such an interpretation.
  if (pitches.length>=4 && hint!=null && hint!==bass && notes.filter(n=>pc(n)===bass).length===1) {
    const above = signature(pitches.filter(n=>n!==bass).map(n=>n-hint))
    const upper = matches.get(above)?.find(q=>!q.omitted)
    if (upper && (!choices.length || choices[0].omitted || choices[0].kind.endsWith('add9')))
      choices.unshift({...upper,root:hint,guest:true})
  }

  const [first, second] = choices
  if (!first) {
    const guides = hint!=null && pitches.length===2 && pitches.every(n=>[4,10].includes(pc(n-hint)))
    const degrees = notes.map(n=>hint===null ? '' : offset[pc(n-hint)])
    const labels = notes.map((n,i) => hint===null ? spell(n,tonic) :
      letterFor(n,spell(hint,tonic),degrees[i]) ?? spell(n,tonic))
    const name = ['Silence',labels[0],'Dyad'][pitches.length] ?? 'Note set'
    let why = 'These notes leave the chord name open.'
    if (!notes.length) why = 'Add a note to begin.'
    else if (pitches.length===1) why = 'One pitch class leaves the harmony open.'
    else if (guides) why = 'The third and seventh suggest '+spell(hint,tonic)+'7. The same two pitches also fit '+ordinary[pc(hint+6)]+'7. Listen for the bass.'
    else if (pitches.length===2) why = 'Two pitches can belong to several chords. Listen for the bass.'
    return {name,root:null,labels,degrees,why,other:''}
  }

  const result = describe(notes,tonic,bass,first)
  const other = second && !second.omitted ? describe(notes,tonic,bass,second).name : ''
  const inverted = first.root!==bass
  let why = ''
  if (first.guest) why = 'The note after the slash sits below the chord and outside it.'
  else if (first.kind==='5') why = inverted ?
    'The fifth is in the bass. From there up to the root is a fourth. The third is still missing.' :
    'Root and fifth leave the third open. Neither major nor minor is settled.'
  else if (first.omitted) why = 'The fifth is missing. The other notes still spell '+result.name+'.'
  else if (other) why = 'The bass leans towards '+result.name+'. The surrounding chords can suggest '+other+'.'
  else if (inverted) why = 'The note after the slash is the lowest note. The root stays '+spell(first.root,tonic)+'.'
  else if (first.kind.endsWith('add9')) why = 'The ninth joins the triad. There is no seventh.'
  return {...result,other,why}
}
