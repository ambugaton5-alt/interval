// The spelling follows the letter of the requested scale degree. For example
// D7 in C uses #4, whereas the minor subdominant uses b6.
const natural=[0,2,4,5,7,9,11], letters='CDEFGAB'
const mod=(n,m)=>(n%m+m)%m
export const keys=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B']
const open=[64,59,55,50,45,40]

// Find a compact position among all assignments to distinct strings. Notes
// still ringing from an earlier onset keep their strings (a pedal, for example).
function fretboard(pieces){
  const notes=[], times=[...new Set(pieces.map(p=>p.t))].sort((a,b)=>a-b)
  let last=4
  for(const time of times){
    const onset=pieces.filter(p=>p.t===time).sort((a,b)=>a.midi-b.midi)
    const live=notes.filter(n=>n.t+n.d>time+1e-7)
    let best=Infinity, grip
    function tryNext(played){
      if(played.length===onset.length){
        const frets=[...played,...live].map(p=>p.fret).filter(Boolean)
        const high=Math.max(0,...frets),low=Math.min(high,...frets)
        const cost=(high-low)**2*7+high*2+Math.abs(high-last)*.75+
          (played.some(n=>!n.fret) ? Math.max(0,high-6)*4 : 0)+
          played.filter((n,i)=>i && n.string>played[i-1].string).length*150
        if(cost<best){best=cost;grip=played}
        return
      }
      const {id,name,midi,t,d}=onset[played.length]
      open.forEach((pitch,i)=>{
        const fret=midi-pitch,string=i+1
        if(fret<0 || fret>22 || [...played,...live].some(n=>n.string===string)) return
        tryNext([...played,{id,name,midi,string,fret,t,d}])
      })
    }
    tryNext([])
    if(!grip) throw RangeError('No distinct strings for '+onset.map(n=>n.midi))
    last=Math.max(0,...grip.map(p=>p.fret))
    notes.push(...grip)
  }
  return notes
}

export function plate(key,title){
  const m=/^([A-G])([#♯b♭]?)$/.exec(key)
  if(!m) throw RangeError('Use a tonic such as C, F# or B♭')
  const letter=letters.indexOf(m[1])
  const tonic=natural[letter]+(m[2]?('♯#'.includes(m[2])?1:-1):0)
  const root=52+mod(tonic-4,12)
  function pitch(degree){
    const [,acc,num,shift]=/^([#b]*)([1-9][0-9]*)([-+]?)$/.exec(degree)
    const i=Number(num)-1,j=mod(letter+i,7)
    const step=natural[i%7]+12*Math.floor(i/7)+acc.length*(acc[0]==='b'?-1:1)
    const alter=mod(tonic+step-natural[j]+6,12)-6
    const name=letters[j]+(alter<0?'♭':'♯').repeat(Math.abs(alter))
    return {name,midi:root+step+12*(shift==='+'?1:shift==='-'?-1:0)}
  }
  const pieces=[], lines=[], labels=[]
  const rule=(x1,y1,x2,y2,role='ink')=>lines.push({x1,y1,x2,y2,role})
  function note(x,y,degree,t,d,role='tone'){
    const piece={id:pieces.length,x,y,...pitch(degree),t,d,role}
    pieces.push(piece)
    return piece
  }
  function finish(question,answer,sentences){
    const play=fretboard(pieces)
    const neck=play.map(({id,name,midi,string,fret})=>({id,name,midi,string,fret}))
    return {title,key,question,answer,sentences,pieces,lines,labels,neck,play}
  }
  return {note,name:d=>pitch(d).name,midi:d=>pitch(d).midi,
    label:(x,y,text,role='text')=>labels.push({x,y,text,role}),
    line:(a,b,role)=>rule(a.x,a.y,b.x,b.y,role),rule,finish}
}
