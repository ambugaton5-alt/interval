// The musical contracts in practice.js, LV and IV_QUAL. No daily work or history.
import {degree, spell, intervals, triad, positions, qualities, chord} from './theory.js'
import {stack,pluck} from './index.js'

const names={
  maj:['','major'], min:['m','minor'], dim:['°','diminished'], aug:['+','augmented'],
  sus4:['sus4','suspended fourth'], dom7:['7','dominant seventh'], maj7:['maj7','major seventh'], m7:['m7','minor seventh']
}
const all=Array.from({length:12},(_,i)=>i+1)
const sets={
  degree:[[0,1,2],null,[0,2,4],[0,1,2,3,4,5,6],all.map(x=>x-1)],
  interval:[[3,4,7,12],[3,4,8,9],all,all,[3,4,5,7,8,9,12]],
  chords:[['maj','min'],['maj','min','dim','aug'],['dom7','maj7','m7'],Object.keys(names)]
}
export function address(hash) {
  const m=/^#?\/practice\/hear-(degree|interval|chords)(?:\?(.*))?$/.exec(hash)
  if (!m) return null
  const kind=m[1], query=new URLSearchParams(m[2]), level=Number(query.get('level')??1)
  if ([...query.keys()].some(k=>!['only','level','today'].includes(k)) ||
    !Number.isInteger(level) || level<1 || level>sets[kind].length) return null
  if (kind==='degree' && level===2 && !query.has('only')) return {kind:'homes'}
  let choices=sets[kind][level-1]
  if (query.has('only')) {
    if (kind==='degree') return null
    const a=query.get('only').split(',')
    choices=kind==='interval'?a.map(Number):a
    if (!choices.every(c=>kind==='interval'?all.includes(c):Object.hasOwn(names,c))) return null
  }
  return {kind,level,choices}
}
export const topics=[
  ['Two homes',''],
  ...Object.entries({
    degree:['First three degrees',null,'Tonic triad','Scale degrees','Chromatic degrees'],
    interval:['Four intervals','Thirds and sixths','Ascending intervals','Both directions','Together'],
    chords:['Major and minor','Four triads','Sevenths','Eight chords']
  }).flatMap(([kind,titles])=>titles.flatMap((name,i)=>name?[[name,'#/practice/hear-'+kind+'?level='+(i+1)]]:[]))
]

const ord=['root','second','third','fourth','fifth','sixth','seventh']
// A second view of the same question. The player still locates sound first.
// The supplied draw and direction make every possible trial reproducible.
export function listen(s,route,draw,down=false) {
  const {kind,choices,level}=route, h=s.homes[0], {tuning,limit}=s
  if (kind==='homes') throw RangeError('Use the fork for a pair of homes')
  const pick=choices[draw%choices.length]
  const spots=positions(tuning,limit)
  const at=midi=>spots.filter(p=>p.midi===midi).sort((a,b)=>Math.abs(a.fret-s.note.fret)-Math.abs(b.fret-s.note.fret))[0]
  const root=48+h.root, origin=at(root)
  if(kind==='degree'){
    const offset=level===5?pick:h.steps[pick], target=at(root+offset), d=degree(h,target.midi)
    const cue= [0,3,4,0].flatMap((i,j)=>stack(triad(h,i),j*.59,.55))
    const path=[target]
    if(d.inScale && offset) {
      const i=h.steps.indexOf(offset), dir=i<=3?-1:1
      for(let j=i+dir;j>=0 && j<=7;j+=dir) path.push(at(root+(j===7?12:h.steps[j])))
    } else if (offset) path.push(at(root+(offset>6?12:0)))
    const pitch=path.map(p=>degree(h,p.midi).name).join(' → ')
    return {kind,target,origin,cue:[...cue,pluck(target,2.65,1.4)], title:'One home',
      prompt:'Sing the last note back. Find it on a string.',answer:d.name+' · '+d.label+' in '+h.title,
      reason:d.inScale?'Sing the steps home. '+pitch:'Outside this scale. Compare it directly with home. '+pitch,
      extra:path.map((p,i)=>pluck(p,i*.6,.56)), action:'Path home',role:'home',name:d.name,anchor:h.tonic}
  }
  if(kind==='interval'){
    const sign=level===4 && down?-1:1, start=at(root+(sign===-1?12:0)), target=at(start.midi+sign*pick)
    const together=level===5
    const other=spots.find(p=>p.midi===target.midi && p.string!==start.string)
    const pair=[start,together && other?other:target]
    const degreeIndex=[0,1,1,2,2,3,3,4,5,5,6,6,7][pick]
    const name=spell(h.tonic,(7+sign*degreeIndex)%7,sign*pick)
    return {kind,target:pair[1],origin:start,cue:[pluck(start,0,together?1.85:.8),pluck(pair[1],together?0:.86,1.85)],title:'Two notes',
      prompt:together?'Sing the upper note. Find it on a string.':'Sing the second note. Find it on a string.',
      answer:h.tonic+(together?' + ':' → ')+name+' · '+intervals[pick],
      reason:pick+(pick===1?' semitone':' semitones')+(sign<0?' down':' up')+' from '+h.tonic+'. Hear the two pitches in reverse.',
      extra:[pluck(pair[1],0,.75),pluck(start,.8,1.25)],action:'Reverse',role:'tone',name,anchor:h.tonic}
  }
  if(kind!=='chords') throw RangeError('Use the fork for a pair of homes')
  const [suffix,title]=names[pick], tones=qualities[suffix]
  // Ask for the highest pitch, then separate all the voices so even two
  // qualities with the same fifth have an audible explanation.
  const strings=new Set()
  const notes=tones.map(n=>{
    const options=spots.filter(p=>p.midi===root+n && !strings.has(p.string))
    // Four strings can't always give each note its own. The page seats the chord in one hand afterwards.
    const p=options.at(-1) ?? spots.find(p=>p.midi===root+n)
    strings.add(p.string)
    return p
  }), target=notes.at(-1)
  const labels=tones.map((n,i)=>spell(h.tonic,i===1&&n===5?3:i*2,n))
  const c=chord(h.tonic+suffix)
  return {kind,target,origin:notes[0],cue:notes.map((p,i)=>({...pluck(p,.012*i,2),level:.52})),title:'One chord',
    prompt:'Sing the top note. Find it on a string, then name the chord by ear.',
    answer:c.name+' · '+title,
    reason:labels.join(' · ')+'. '+tones.slice(1).map((n,i)=>'The '+ord[(i+1)*2]+
      (n===5?' is replaced by a fourth':' is '+n+' semitones above the root')).join('. ')+'.',
    extra:notes.map((p,i)=>pluck(p,.53*i,1.4)),action:'Separate notes',role:'root',name:labels.at(-1),anchor:h.tonic}
}
