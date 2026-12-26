// One column is one attack. Keep the spelling alongside the sounding
// pitch so a new name need not send the player to a different fret.
import { makeKey, show, mod, octaveOf } from '../kit.js'

export const words = [
  'note-name','sharp','flat','natural','accidental','enharmonic','chromatic',
  'octave-number','register','timbre','frequency'
]

const sharp = 'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')
const flat = 'C D♭ D E♭ E F G♭ G A♭ A B♭ B'.split(' ')
const contexts = {
  1:['A','A♭'], 3:['B','B♭'], 6:['G','D♭'], 8:['E','E♭'], 10:['F♯','F']
}
const single = (midi,name,voice) => ({ notes:[midi], names:[name], ...(voice?{voice}:{}) })

// Pick a nearby pitch with two familiar names. This keeps the sharp
// and flat examples one fret from a plain letter, even in remote keys.
function neighbours(target) {
  const midi = [target,target-1,target+1].find(n=>contexts[n%12])
  const pc = midi%12
  return { midi, up:sharp[pc], down:flat[pc], keys:contexts[pc] }
}

function accidental(key,lower) {
  const delta = lower ? -1 : 1
  const ordered = key.degrees.map((_,i)=>key.degrees[(i+(lower?6:3))%7])
  const outside = ordered.filter(d=>!key.has(mod(d.pc+delta,12)))
  // Prefer a natural normally found in the key. If every such alteration
  // would sound another scale note, cancel a sign in the key signature.
  // A carried key of C♯ or C♭ can require a double sign.
  const d = outside.find(n=>n.sp.acc===0) ?? outside.find(n=>n.sp.acc===-delta)
    ?? outside.find(n=>Math.abs(n.sp.acc+delta)<=2)
  const base = 60+key.tpc+d.step-(lower?12:0)
  const usual = show(d.sp), changed = show({...d.sp,acc:d.sp.acc+delta})
  const strike = () => single(base+delta,changed)
  return {
    title:'Accidental', tonic:show(key.tonic),
    question:`In ${show(key.tonic)} major, which of these three notes takes the sign from the first one?`,
    answer:`An accidental changes one note in one octave until the bar line or another sign. In ${show(key.tonic)} major, play ${changed} twice. Listen for the step ${lower?'up':'down'} to ${usual} across the line.`,
    columns:[strike(),strike(),single(base,usual)], focus:1, option:['Raise','Lower']
  }
}

export function study(word,tonic='C',alternate=false) {
  const key=makeKey(tonic,'major'), degrees=key.degrees
  const start=60+key.tpc, home=show(key.tonic)
  const names=degrees.map(d=>show(d.sp))
  const third=names[2], sixth=names[5]
  const up=neighbours(start+6), down=neighbours(start-2)
  switch (word) {
    case 'note-name': return {
      title:'Note names',
      question:`Name the notes of ${home} major in order. Where are the two one-fret gaps?`,
      answer:`A major scale gives each letter one turn. Play ${home} major and sing the names. Listen for the little steps from ${third} to ${names[3]} and ${names[6]} to ${home}. Just one fret each.`,
      columns:[...degrees.map((d,i)=>single(start+d.step,names[i])),single(start+12,home)], focus:3
    }
    case 'sharp': return {
      title:'Sharp',
      question:`Keep the letter ${up.up[0]}. Where does a sharp take your finger?`,
      answer:`A written sharp (♯) raises a note one fret. Play ${up.up[0]}, then ${up.up}, and sing that little rise. On a tuner, even a hair above ${up.up[0]} counts as sharp.`,
      columns:[single(up.midi-1,up.up[0]),single(up.midi,up.up)], focus:1
    }
    case 'flat': return {
      title:'Flat',
      question:`What would you play one fret below ${down.down[0]} if the letter has to stay the same?`,
      answer:`A flat (♭) lowers a note one fret. Play ${down.down[0]} and hum along. Keep humming ${down.down[0]} as you play ${down.down}. Listen for the rub between your voice and the string.`,
      columns:[single(down.midi+1,down.down[0]),single(down.midi,down.down)], focus:1
    }
    case 'natural': {
      const sign=alternate?down.down:up.up, plain=sign[0]
      const m=alternate?down.midi:up.midi
      return {
        title:'Natural',
        question:`Which way will ♮ move ${sign}?`,
        answer:`A natural (♮) cancels a sharp or flat. Play ${sign}, then ${plain} natural. Listen for the one-fret ${alternate?'rise':'drop'}. Try it after a ${alternate?'sharp':'flat'} and your finger goes the other way.`,
        columns:[single(m,sign),single(m+(alternate?1:-1),plain)], focus:1, option:['After ♯','After ♭']
      }
    }
    case 'accidental': return accidental(key,alternate)
    case 'enharmonic': return {
      title:'Enharmonic',
      question:`Do you write this fret the same way in ${up.keys[0]} major and ${up.keys[1]} major?`,
      answer:`Play ${up.up} from ${up.keys[0]} major, then ${up.down} from ${up.keys[1]} major. Leave your finger right there and listen. Two names for the same pitch are enharmonic.`,
      columns:[single(up.midi,up.up),single(up.midi,up.down)], focus:1, keys:up.keys.slice()
    }
    case 'chromatic': return {
      title:'Chromatic',
      question:`Take every half step ${alternate?'down':'up'} from ${home}. How many moves bring you back to that name?`,
      answer:`A chromatic scale takes every half step. Play the first few notes ${alternate?'down':'up'} one string, a fret at a time. Listen for ${home} coming round again an octave ${alternate?'lower':'higher'}.`,
      columns:Array.from({length:13},(_,i)=>{
        const m=start+(alternate?12-i:i)
        return single(m,i===0||i===12?home:(alternate?flat:sharp)[m%12])
      }), focus:1, option:['Up','Down']
    }
    case 'octave-number': {
      const option=['Octaves','Across C']
      if (alternate) {
        const edge=[6,0,1].map(letter=>degrees.find(d=>d.sp.letter===letter).sp)
        const columns=edge.map((sp,i)=>single([59,60,62][i]+sp.acc,show(sp)))
        const [b,c,d]=edge.map(show)
        return { title:'Octave numbers', option, columns, focus:1,
          question:`From ${b} through ${c} to ${d}, where does the octave number change?`,
          answer:`Each numbered octave starts on the letter C. Play ${b}3, ${c}4 and ${d}4. Listen to that first little step. The number changes there, even though the jump is far short of an octave.` }
      }
      const columns=[-24,-12,0].map(n=>single(start+4+n,third))
      const labels=columns.map(c=>third+octaveOf(c.notes[0],degrees[2].sp))
      return { title:'Octave numbers', option, columns, focus:1,
        question:`All three notes are called ${third}. How can another player find the middle one?`,
        answer:`The octave number tells you which ${third} to play. Pick ${labels[0]}, ${labels[1]} and ${labels[2]} in turn. Listen for the same jump each time the number goes up by one. Middle C is C4.` }
    }
    case 'register': return {
      title:'Register',
      question:'Listen for the bass, then the top note. Have the gaps inside this chord changed?',
      answer:`Register is how high or low the music sits. Play both ${third} minor chords and follow the bass up an octave. Listen again for the other two notes. They make exactly the same leap.`,
      columns:[0,12].map(d=>({notes:[40,47,55].map(m=>m+key.tpc+d),names:[third,names[6],names[4]]})), focus:1
    }
    case 'timbre': return {
      title:'Timbre',
      question:`Same string, same ${sixth}. Which pluck sounds brighter?`,
      answer:`Timbre is the colour of a sound. Pluck ${sixth} near the neck, then near the bridge. Listen for the brighter edge as the high harmonics come forward, even on this ideal string.`,
      columns:['neck','bridge'].map(voice=>single(start+9,sixth,voice)), focus:1
    }
    case 'frequency': return {
      title:'Frequency and concert pitch',
      question:`When ${sixth} rises an octave, how fast does the string vibrate?`,
      answer:`Frequency tells you how fast a string vibrates. Concert A4 is 440 Hz, or 440 cycles a second. Play both ${sixth} notes and listen for the octave. The higher one vibrates twice as fast.`,
      columns:[single(start-3,sixth,'pure'),single(start+9,sixth,'pure')], focus:1
    }
    default: throw new RangeError('Unknown pitch study '+word)
  }
}
