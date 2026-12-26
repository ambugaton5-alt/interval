// Count from the written note, not its pitch class. B♯ already reaches the
// next C, so folding it into the octave too soon would lose twelve steps.
const letters = 'CDEFGAB'
const natural = [0,2,4,5,7,9,11]
const signs = ['𝄫','♭','','♯','𝄪']
const names = ['', 'unison','second','third','fourth','fifth','sixth','seventh',
  'octave','ninth','tenth','eleventh','twelfth','thirteenth','fourteenth','fifteenth']

function pitch(label) {
  if (typeof label!=='string' || !label) return null
  const i=letters.indexOf(label[0]), mark=signs.indexOf(label.slice(1))
  return i<0 || mark<0 ? null : natural[i]+mark-2
}

export function pc(label) {
  const p=pitch(label)
  return p===null ? null : (p+12)%12
}

const perfect = ['diminished','perfect','augmented']
const major = ['diminished','minor','major','augmented']

// The number selects the letter. The half steps select its accidental.
// Stop at single augmentation or diminution, and at double accidentals.
export function measure(first,number,steps) {
  const p=pitch(first)
  if (p===null || !Number.isInteger(number) || number<1 || number>15 ||
    !Number.isInteger(steps) || steps<0 || steps>24) return null

  const i=number-1, d=i%7
  const delta=steps-(natural[d]+12*Math.floor(i/7))
  const quality=d===0 || d===3 || d===4 ? perfect[delta+1] : major[delta+2]
  if (!quality) return null
  const end=letters.indexOf(first[0])+i
  const mark=signs[p+steps-natural[end%7]-12*Math.floor(end/7)+2]
  if (mark===undefined) return null
  const last=letters[end%7]+mark
  return {first,last,number,steps,quality,name:quality+' '+names[number]}
}

// Prefer the ordinary interval. For two tritone spellings, favour whichever
// needs fewer marks, e.g. B to F before B to E♯.
function rank(interval) {
  const {quality,last}=interval
  return (quality==='augmented' || quality==='diminished' ? 3 : 0) +
    Math.abs(signs.indexOf(last.slice(1))-2)
}

export function choices(first,steps) {
  const out=[]
  for (let n=1;n<=15;n++) {
    const interval=measure(first,n,steps)
    if (interval) out.push(interval)
  }
  return out.sort((a,b)=>rank(a)-rank(b))
}

export function invert(interval) {
  if (!interval) return null
  let {first,last,number,steps}=interval
  const check=measure(first,number,steps)
  if (!check || check.last!==last) return null
  while (number>8 || steps>12) {
    number-=7
    steps-=12
  }
  return measure(last,9-number,12-steps)
}
