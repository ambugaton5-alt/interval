import {plate} from './plate.js'

// Short sound signatures let you hear a return without inventing a song.
export function form(key='C'){
  const p=plate(key,'Song form')
  const patterns={
    A:['1','3'], B:['5','2'], Verse:['2','3'], Chorus:['5','8']
  }
  let t=0
  ;[
    ['AABA',['A','A','B','A']],
    ['AAB',['A','A','B']],
    ['Verse and chorus',['Verse','Chorus','Verse','Chorus']]
  ].forEach(([title,sections],i)=>{
    const y=.20+i*.315
    p.label(.115,y,title,'title')
    sections.forEach((part,j)=>{
      const x=.31+j*.185
      p.label(x,y-.112,part)
      const pair=patterns[part].map((degree,k)=>
        p.note(x+(k-.5)*.067,y+.024,degree,t+.31*k,.28,
          part==='B'||part==='Chorus'?'change':'tone'))
      p.line(...pair)
      p.rule(x+.091,y-.125,x+.091,y+.104,'quiet')
      t+=.84
    })
    t+=.52
  })
  return p.finish('After the two opening A sections, which form brings A back at the end?',
    'AABA. B takes you away for a moment, then the last A brings the opening back.',[
      'Here each pair of notes stands for a whole section. Follow the first pair through the first two rows and hear where AAB stops.',
      'A verse can carry new words on the same tune each time it returns. The chorus often brings back the same words as well.'
    ])
}

const frequency=midi=>440*2**((midi-69)/12)
export function overtones(key='C'){
  const p=plate(key,'Overtones')
  const f=frequency(p.midi('1'))
  const left=.256,right=.92
  const position=hz=>left+hz/(f*5.25)*(right-left)
  const comparisons=[]
  for(const [i,interval] of ['5','b2'].entries()){
    const y=.145+i*.49
    const high=frequency(p.midi(interval)),n=i?1:3,m=i?1:2
    p.label(.106,y+.105,i?'Minor second':'Perfect fifth','title')
    const gap=Math.abs(f*n-high*m)
    const text=gap.toFixed(2)+' Hz apart'
    p.label(.70,y+.312,text,'title')
    const pair=[]
    for(const [j,a] of ['1',interval].entries()){
      const note=p.note(.209,y+j*.188,a,i*2.6,2.2,j?'tone':'home')
      const hz=frequency(note.midi), row=y+j*.188, focus=j?m:n
      p.rule(left,row,right,row,'quiet')
      for(let k=1;k*hz<=f*5.25;k++){
        const point=position(k*hz),size=k===focus?.059:.028
        p.rule(point,row-size,point,row+size,k===focus?(j?'tone':'home'):'ink')
        if(k===focus) pair.push({x:point,y:row,id:note.id,partial:k,hz:k*hz})
      }
    }
    p.line(pair[0],pair[1],'quiet')
    comparisons.push({pair,gap})
  }
  return {...p.finish('Which pair has two strong vibrations so close in speed that they almost line up?',
    'The first pair is a perfect fifth. On ideal strings, the lower string’s third harmonic almost meets the upper string’s second.',[
      'Each tick marks a multiple of a string’s frequency. Follow the tall ticks to compare the rates of vibration.',
      'In the minor second, the strings themselves are close enough in pitch to interact in the ear, but far enough apart to make a rough flutter. The register and the sound of the instrument matter too.'
    ]),comparisons}
}
