import { measure } from './spell.js'

// Follow the major scale until it would put two letters on one tick.
// A shortened interval may need a smaller step near the end. Spell
// that new step, too, so every label still agrees with its fret.
export function marks({first,last,number,steps}) {
  // An augmented unison has one letter. The low piece names the start.
  // A diminished second has two letters that occupy the very same fret.
  const out = number === 1 ? [] : [{pos:0, letter:first}]
  for (let i=1; i<number-1; i++) {
    const major = [0,2,4,5,7,9,11][i%7] + 12*Math.floor(i/7)
    const ceiling = steps - (number-1-i)
    const target = Math.min(major,ceiling)
    // A double accidental on the starting note can make the desired
    // scale step require a triple sign. Choose the nearest legal tick.
    const low = out.at(-1).pos
    let note
    for (const pos of [target,target-1,target+1]) {
      if (pos <= low || pos > ceiling) continue
      note = measure(first,i+1,pos)
      if (note) break
    }
    if (!note) throw new RangeError('Cannot place letter '+(i+1)+' between '+first+' and '+last)
    out.push({pos:note.steps, letter:note.last})
  }
  out.push({pos:steps, letter:last})
  return out
}
