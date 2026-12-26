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
    answer:`The second one. Both sound ${changed}. A sign carries to that same letter and octave until another sign or the bar line. After the line, play ${usual} again.`,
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
      answer:`${names[2]} to ${names[3]} and ${names[6]} to ${home}. Those are steps 3 to 4 and 7 to 8. Each letter gets one turn before ${home} comes round again.`,
      columns:[...degrees.map((d,i)=>single(start+d.step,names[i])),single(start+12,home)], focus:3
    }
    case 'sharp': return {
      title:'Sharp',
      question:`Keep the letter ${up.up[0]}. Where does a sharp take your finger?`,
      answer:`One fret higher, to ${up.up}. On a tuner, “sharp” can mean even a little above the target. A written ♯ raises the plain note one semitone.`,
      columns:[single(up.midi-1,up.up[0]),single(up.midi,up.up)], focus:1
    }
    case 'flat': return {
      title:'Flat',
      question:`What would you play one fret below ${down.down[0]} if the letter has to stay the same?`,
      answer:`${down.down}. A flat lowers the plain note one semitone. Sing the upper note first, then slide down a fret while you keep singing it.`,
      columns:[single(down.midi+1,down.down[0]),single(down.midi,down.down)], focus:1
    }
    case 'natural': {
      const sign=alternate?down.down:up.up, plain=sign[0]
      const m=alternate?down.midi:up.midi
      return {
        title:'Natural',
        question:`Which way will ♮ move ${sign}?`,
        answer:`${alternate?'Up':'Down'} one fret, to ${plain} natural. The sign restores the plain letter. Try it after a ${alternate?'sharp':'flat'} and your finger goes the other way.`,
        columns:[single(m,sign),single(m+(alternate?1:-1),plain)], focus:1, option:['After ♯','After ♭']
      }
    }
    case 'accidental': return accidental(key,alternate)
    case 'enharmonic': return {
      title:'Enharmonic',
      question:`Do you write this fret the same way in ${up.keys[0]} major and ${up.keys[1]} major?`,
      answer:`${up.keys[0]} major calls it ${up.up}. ${up.keys[1]} major calls it ${up.down}. Each scale needs one of each letter. Play both names and listen for the same pitch.`,
      columns:[single(up.midi,up.up),single(up.midi,up.down)], focus:1, keys:up.keys.slice()
    }
    case 'chromatic': return {
      title:'Chromatic',
      question:`Take every half step ${alternate?'down':'up'} from ${home}. How many moves bring you back to that name?`,
      answer:`Twelve. Count the gaps. There are thirteen sounds because the last one repeats ${home} an octave ${alternate?'lower':'higher'}. Try singing just the first three.`,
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
          answer:`At ${c}4. Each numbered octave runs from the letter C through B. Listen to ${b}3 and ${c}4. The number changes even on this little step.` }
      }
      const columns=[-24,-12,0].map(n=>single(start+4+n,third))
      const labels=columns.map(c=>third+octaveOf(c.notes[0],degrees[2].sp))
      return { title:'Octave numbers', option, columns, focus:1,
        question:`All three notes are called ${third}. How can another player find the middle one?`,
        answer:`Ask for ${labels[1]}. It’s an octave above ${labels[0]} and one below ${labels[2]}. The number tells you which ${third} to play. Middle C is C4.` }
    }
    case 'register': return {
      title:'Register',
      question:'Listen for the bass, then the top note. Have the gaps inside this chord changed?',
      answer:`Every voice rises an octave. The gaps stay the same, so you hear the same voicing of ${third} minor in a higher register. Follow the bass on the way back.`,
      columns:[0,12].map(d=>({notes:[40,47,55].map(m=>m+key.tpc+d),names:[third,names[6],names[4]]})), focus:1
    }
    case 'timbre': return {
      title:'Timbre',
      question:`Same string, same ${sixth}. Which pluck sounds brighter?`,
      answer:'The second. In this model of an ideal string, plucking nearer the bridge gives upper harmonics more weight. Listen for the change in colour while the pitch holds.',
      columns:['neck','bridge'].map(voice=>single(start+9,sixth,voice)), focus:1
    }
    case 'frequency': return {
      title:'Frequency and concert pitch',
      question:`When ${sixth} rises an octave, how fast does the string vibrate?`,
      answer:`Twice as fast. A hertz is one cycle per second. We use concert A4 at 440 Hz.${key.tpc===0?' The lower A here is A3 at 220 Hz.':' Compare the two pure tones.'}`,
      columns:[single(start-3,sixth,'pure'),single(start+9,sixth,'pure')], focus:1
    }
    default: throw new RangeError('Unknown pitch study '+word)
  }
}
