import { makeKey, show } from '../kit.js'

export const words = [
  'roman-numerals','nashville','chord-function','vamp',
  'ostinato','ground','rhythm-changes','gospel'
]

// Write the parts in C. Carry the letter as well as the sound through
// a key change. The bass of the passing chord is a raised fourth even
// when the key signature already puts a sharp on that letter.
export function study(word,tonic='C',alternate=false) {
  const key=makeKey(tonic,'major')
  const [one,two,,four,five,six,seven]=key.degrees.map(d=>show(d.sp))
  function voice(token) {
    const degree=key.degrees['CDEFGAB'.indexOf(token[0])]
    const change=token[1]==='#'?1:token[1]==='b'?-1:0
    const midi=12*(1+Number(token.at(-1)))+key.tpc+degree.step+change
    return {midi,name:show({...degree.sp,acc:degree.sp.acc+change})}
  }
  function parts(score) {
    const notes=score.split(' ').map(voice)
    return {notes:notes.map(n=>n.midi),names:notes.map(n=>n.name)}
  }
  function chord(score,suffix,detail,mark=0,role='root',rootIndex=0) {
    const {notes,names}=parts(score)
    const title=names[rootIndex]+suffix+(rootIndex?'/'+names[0]:'')
    return {notes,names,root:notes[rootIndex]%12,title,detail:detail??names[mark],mark,role}
  }
  function pair(low,high,mark) {
    const {notes,names}=parts(low+' '+high)
    return {notes,names,root:null,title:names[1],detail:names[0],mark,
      role:names[mark]===one?'home':'tone'}
  }
  const I=detail=>chord('C3 E3 G3 C4','',detail,0,'home')
  const vi=detail=>chord('A2 E3 A3 C4','m',detail)
  const IV=detail=>chord('F2 C3 F3 A3','',detail)
  const V=detail=>chord('G2 D3 G3 B3','',detail)

  switch (word) {
    case 'roman-numerals': {
      const minor=vi('vi'), major=chord('A2 E3 A3 C#4','','VI',3,'colour')
      return {
        word,title:'Roman numerals',focus:1,option:['vi','VI'],
        question:alternate?'What changes in the chord when vi becomes VI?':'Which numeral tells you to play a minor chord?',
        answer:alternate
          ? `The third rose a fret from ${one} to ${major.names[3]}. The root is still ${six}, step six of ${one} major. Capitals make VI a major chord here.`
          : `vi means ${six} minor. Sing ${key.degrees.slice(0,6).map(d=>show(d.sp)).join('–')} to find the root on step six. Lowercase means minor here and capitals mean major.`,
        caption:'Count the steps from '+one,
        columns:[I('I'),alternate?major:minor,IV('IV'),V('V')]
      }
    }
    case 'nashville': {
      const number=alternate?'6−':'6m'
      return {
        word,title:'Nashville number system',focus:3,option:['6m','6−'],
        question:`If the band calls ${one} as 1, which chord do you play for ${number}?`,
        answer:`${six} minor. Six gives the root in ${one} major. Both m and a minus sign mean minor. Change key and keep calling the same four numbers.`,
        caption:'1 is '+one+' major',
        columns:[I('1'),IV('4'),V('5'),vi(number)]
      }
    }
    case 'chord-function': {
      const columns=[I('Home'),IV('Away'),chord('G2 D3 F3 B3','7','Tension')]
      if (!alternate) columns.push(I('Home'))
      return {
        word,title:'Chord function',focus:2,option:['Return','Stop on V7'],
        question:alternate?'Sing the note you want to hear after that stop. Where does it lead?':'Which chord pulls hardest towards the last one?',
        answer:alternate
          ? `Try ${one}. Stopping on ${five}7 leaves the pull towards home in your ear. Sing along with its top note, ${columns[2].names[3]}, then rise one fret.`
          : `${five}7. Hear the job each chord does. ${one} sets up home, ${four} takes you away and ${five}7 builds tension. Feel it ease when ${one} returns.`,
        caption:alternate?'The pull of V7':'A trip away from '+one,
        columns
      }
    }
    case 'vamp': {
      const minor=()=>chord('D3 A3 C4 F4','m7','i7',0,'home')
      const next=()=>alternate?minor():chord('G2 D3 B3 F4','7','IV7')
      return {
        word,title:'Vamp',focus:2,option:['Two chords','One chord'],
        question:alternate?'Can you keep a vamp going without changing chords?':'How many chords go by before the pattern starts again?',
        answer:alternate
          ? `Yes. Repeat ${two}m7 with a steady pulse and vary your phrase above it. Try ${seven}, the major sixth of ${two} Dorian.`
          : `Two. Loop ${two}m7 and ${five}7 under a short solo. Play the notes of ${one} major but keep landing on ${two}. That makes ${two} Dorian feel like home.`,
        caption:two+' Dorian',
        columns:[minor(),next(),minor(),next()]
      }
    }
    case 'ostinato': {
      const low=alternate?['A2','C3']:['C3','A2']
      const columns=low.flatMap(bass=>['E4','G4','E4'].map(note=>pair(bass,note,1)))
      const [a,b]=columns.slice(0,2).map(c=>c.title)
      return {
        word,title:'Ostinato',focus:3,option:['Bass down','Bass up'],
        question:'As the bass moves, which three notes come round unchanged?',
        answer:`${a}–${b}–${a}. Sing those three again over the move from ${columns[0].detail} to ${columns[3].detail}. That repeating pattern is an ostinato. Any part can play one.`,
        caption:'Two passes',columns
      }
    }
    case 'ground': {
      const low=['C3','D3','G2','C3'], first=['E4','F4','D4','E4']
      const second=alternate?first:['G4','F4','B3','C4']
      const columns=[first,second].flatMap(top=>top.map((n,i)=>pair(low[i],n,0)))
      return {
        word,title:'Ground bass',focus:4,option:['Vary the top','Repeat the top'],
        question:alternate?'Which line would you keep if you wanted to invent a new tune above it?':'Which line makes the same trip twice?',
        answer:`The bass. Sing ${one}–${two}–${five}–${one} on both passes. A ground is a repeating bass line that can support a different tune each time.`,
        caption:'Follow the low notes',columns
      }
    }
    case 'rhythm-changes': {
      // Two isolated chord colours. Each is a glimpse of a different
      // section, with the same three voices kept in the same register.
      const a=chord(alternate?'D3 A3 C4 F4':'A2 E3 G3 C4','m7',null,3,'tone')
      const b=chord(alternate?'D3 A3 C4 F#4':'A2 E3 G3 C#4','7',null,3,'colour')
      return {
        word,title:'Rhythm changes',focus:1,option:['Sixth root','Second root'],
        question:`What changes in ${a.title} when the bridge uses ${b.title} instead?`,
        answer:`Raise the third from ${a.detail} to ${b.detail}. An A section can open with I–vi–ii–V. The B section, or bridge, chains dominant sevenths like ${b.title} together.`,
        caption:'A section and bridge',columns:[a,b]
      }
    }
    case 'gospel': {
      const passing=chord('F#2 C3 Eb3 A3','°7',null,0,'colour')
      const last=chord('G2 C3 E3 G3','',null,0,'tone',1)
      return {
        word,title:'Gospel harmony',focus:1,option:['Passing chord','Direct'],
        question:alternate?'What does the note after the slash tell the bass player?':'Which chord lets the bass walk up a fret at a time?',
        answer:alternate
          ? `Play ${five} below a ${one} chord. Without the passing chord the bass goes straight from ${four} to ${five}, a whole step.`
          : `${passing.title} fills the gap. In this gospel walk the bass climbs ${four}–${passing.detail}–${five} while ${one} stays put. ${last.title} means a ${one} chord over ${five}.`,
        caption:alternate?'A whole step':'Two half steps',
        columns:alternate?[IV(),last]:[IV(),passing,last]
      }
    }
    default: throw new RangeError('Unknown harmony study '+word)
  }
}
