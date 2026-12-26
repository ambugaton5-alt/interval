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
          ? `VI puts a major chord on step six of ${one} major. Play ${six} minor, then ${six} major. Listen to the third climb a fret from ${one} to ${major.names[3]}. That’s the price of two capitals.`
          : `Roman numerals place each chord’s root on the scale. Play ${one} major, then ${six} minor. Listen for ${one} on top of both grips. Lowercase vi means minor on step six, ${six}.`,
        caption:'Count the steps from '+one,
        columns:[I('I'),alternate?major:minor,IV('IV'),V('V')]
      }
    }
    case 'nashville': {
      const number=alternate?'6−':'6m'
      return {
        word,title:'Nashville number system',focus:3,option:['6m','6−'],
        question:`If the band calls ${one} as 1, which chord do you play for ${number}?`,
        answer:alternate
          ? `A Nashville chart numbers the roots from home. Play ${five} major, then ${six} minor. Hear the bass climb from 5 to 6. A minus sign does the same job as the m in 6m.`
          : `Nashville numbers give each chord’s root a place in the scale. Play 1, 4, 5, 6m in ${one} major. Listen for the turn to minor on ${six}. Change key and the numbers still fit.`,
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
          ? `A chord can point home even when the music stops short. Play ${five}7 and sing its highest note here, ${seven}. Let the chord die away and sing up a half step to ${one}.`
          : `A chord’s function is the job it does. Play ${one} to set up home, then ${four} to leave it. Listen for the pull of ${five}7 and the way it eases when ${one} comes back.`,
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
          ? `A vamp can be one chord played over and over. Try ${two}–${seven}–${two} over ${two}m7. Listen for the bright note in the middle. That’s ${seven}, the major sixth of ${two} Dorian.`
          : `A vamp is a short backing that goes round and round. Play ${two}m7 and ${five}7. Listen for ${four} at the top of both grips. Try a little tune that lands on ${two} each time round.`,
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
        answer:`Play ${a}–${b}–${a} over ${columns[0].detail}, then play it exactly the same way over ${columns[3].detail}. That repeating figure is an ostinato. Listen to the bass ${alternate?'lift':'drop'} under it.`,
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
        answer:alternate
          ? `A ground bass is a low line that keeps coming round. Play ${one}–${two}–${five}–${one}. Here the tune repeats too. Sing a new ending over the same bass and listen to the last pair.`
          : `A ground bass is a low line that repeats under a tune. Play ${one}–${two}–${five}–${one} twice. Listen for ${columns[0].title} over the first ${one} and ${columns[4].title} when the bass starts again.`,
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
        answer:`Jazz players call this AABA chord pattern rhythm changes. I–vi–ii–V can open the A section. The bridge links dominant sevenths. Play ${a.title}, then ${b.title}. Hear ${a.detail} rise to ${b.detail}.`,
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
          ? `Play ${four}, then ${last.title}. The slash puts ${five} under ${one} major. Hear the bass climb a whole step from ${four} to ${five}. That leaves room for a passing chord in the middle.`
          : `Try a gospel bass walk. Play ${four}–${passing.detail}–${five} and sing ${one} over it. Listen for ${one} in all three chords. The passing chord, ${passing.title}, gives the bass that extra step.`,
        caption:alternate?'A whole step':'Two half steps',
        columns:alternate?[IV(),last]:[IV(),passing,last]
      }
    }
    default: throw new RangeError('Unknown harmony study '+word)
  }
}
