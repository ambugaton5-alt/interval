// A fork in pictures/plate coordinates. A branch is a possible future, so
// play is one timeline and the two endpoints are alternatives, never a grip.
import {study, degree, role, mod, pc, chordName, scale, landing} from './theory.js'
export * from './theory.js'

export function move(a,b) {
  const n = b.midi-a.midi, count = Math.abs(n)
  if (!n) return 'Hold the same fret.'
  if (a.string!==b.string) return 'Try string '+b.string+', fret '+b.fret+'.'
  return 'Move '+(n>0?'up ':'down ')+(count===1?'one fret':count+' frets')+' to fret '+b.fret+'.'
}
function feeling(h) {
  const {name,n,inScale,interval} = h.degree
  if (!inScale) return name+' lies outside '+h.title+'.'
  if (!n) return name+' is home.'
  if (n===11) return name+' leans into '+h.tonic+'.'
  if (n===1) return name+' sits just above home.'
  if (n===9 && h.mode==='dorian') return name+' is the bright sixth.'
  if (n===6 && h.mode==='lydian') return name+' is the raised fourth.'
  return name+' is the '+interval+'.'
}
export function explanation(s, side) {
  const h=s.homes[side], alt=s.homes[1-side], d=h.degree, c=s.lead.at(-1), {midi}=s.note
  const local = role(c,midi), insideName=chordName(c,midi)
  const now = local==='outside the chord' ? d.name+' sits outside '+c.name+'.' :
    'On '+c.name+', '+insideName+' is the '+local+'.'+(d.name===insideName?'':' Here it’s spelt '+d.name+'.')
  const key = !d.inScale ? 'The scale has '+h.names.join(' ')+'. Hear the extra colour against it.' :
    Math.abs(h.target.midi-midi)===11 ? 'The semitone '+(d.n===11?'above':'below')+' is off this neck. Hear '+h.tonic+' an octave '+(d.n===11?'lower':'higher')+' instead.' :
    d.n===4 && h.mode==='phrygianDominant' ? 'Listen for the gap from '+h.names[1]+' to '+d.name+'. Three frets separate the flat second and the major third.' :
    d.n===8 && h.mode==='minor' ? 'The flat sixth sits one semitone above '+h.names[4]+', the fifth. Raise it one fret and you have the Dorian sixth.' :
    d.n===9 && h.mode==='dorian' ? 'Natural minor would put '+degree(h,midi-1).name+' here. The extra fret gives '+h.title+' its lift.' :
    d.n===11 ? 'Hold it over '+h.end.name+' for the major seventh. Let it rise a semitone into '+h.tonic+'.' :
    d.n===6 && h.mode==='lydian' ? 'One semitone below is '+degree(h,midi-1).name+', the ordinary fourth. The raised fourth is the sound to listen for in '+h.title+'.' :
    d.n===1 ? 'Hear the semitone from '+d.name+' down to '+h.tonic+'. Try keeping the rub for a moment before you move.' :
    d.n===0 ? 'The bass comes to your finger. Stay there while the other ending moves away.' :
    'Above '+h.tonic+' it spans '+d.n+' semitones within the octave. '+(h.end.tones.includes(mod(midi))?'It belongs to the closing triad.':'It adds a colour beyond the closing triad.')
  const fit = s.shared ? 'Both homes fit '+s.lead.map(c=>c.name).join(' → ')+'. '+(
    s.lead.length===2 && h.mode==='dorian' && alt.mode==='major' && c.root===h.pcs[3] &&
    s.lead[0].name===h.end.name && c.name===h.names[3] && h.pcs[6]===alt.root ?
      'Hear i–IV here, or ii–V waiting for '+alt.tonic+'.' : 'Either hearing is fair.') :
    s.homes.filter(x=>x.out.length).map(x=>x.title+' leaves out '+x.out.map(p=>degree(x,p).name).join(', ')+'.').join(' ')+' Try it as a change of key.'
  const swap = 'Keep '+d.name+' ringing. Change just the bass from '+h.tonic+' to '+alt.tonic+
    '. '+alt.degree.name+(alt.degree.name===d.name?'':' (same pitch)')+' becomes '+alt.degree.label+' in '+alt.title+
    (alt.degree.inScale?'.':', outside the scale.')
  return {answer:feeling(h), sentences:[now+' '+key,fit,swap], motion:move(s.note,h.target)}
}

const bassMidi = (root,below)=>{
  const midi=30+mod(root-30)
  return midi>=below?midi-12:midi
}
export function bass(c,below) {
  return {kind:'bass',name:c.low,midi:bassMidi(c.bass,below)}
}
// One backing instrument distinct from the player's string. Keep common tones
// in their register. Never double the held pitch with a fresh attack.
export function stack(c,t,d,held=null,thin=false) {
  const notes=[{...bass(c,held??Infinity),t,d,level:.55}]
  if (thin) return notes
  const tones = c.tones.filter(p=>p!==c.bass && (held===null || p!==mod(held)))
  for (const [i,p] of tones.entries()) {
    const delay=.014*(i+1)
    notes.push({kind:'harmony',midi:48+mod(p-48),t:t+delay,d:d-delay,level:.52/Math.sqrt(tones.length)})
  }
  return notes
}
export const pluck=(p,t,d)=>({...p,kind:'finger',t,d,level:.86})
export function score(s, side=null, action='hold') {
  const h=s.homes[side], held=s.note.midi
  if (action==='bass') return [{...bass(h.end,held),t:0,d:1.1,level:.65}]
  const beat=1.05, end=s.lead.length*beat+.14, length=end+(h?1.68:0)
  const release = h && action==='move' && h.target.midi!==s.note.midi
  const play=[pluck(s.note,0,release?end+.55:length)]
  s.lead.forEach((c,i)=>play.push(...stack(c,.14+i*beat,beat,held)))
  if (h) {
    play.push(...stack(h.end,end,1.68,held,action==='swap'))
    if (release) play.push(pluck(h.target,end+.55,1.13))
  }
  return play
}
export function picture(s=study(), side=0, action='hold') {
  const h=s.homes[side], c=s.lead.at(-1), {note}=s
  const play=score(s,side,action), parts=explanation(s,side)
  const pieces=[], lines=[], labels=[]
  const covered=[
    {x:.5,y:.056,text:'Held note',role:'quiet'},
    {x:.5,y:.92,text:'Chord root',role:'quiet'}
  ]
  const label=(x,y,text,role)=>labels.push({x,y,text,role})
  const add=(x,y,name,role,voice,extra={})=>{
    const piece={id:pieces.length,x,y,role,name,midi:voice.midi,t:voice.t,d:voice.d,...extra}
    pieces.push(piece)
    return piece
  }
  const finger=add(.5,.26,h.degree.name,'change',play[0])
  const t=.14+(s.lead.length-1)*1.05
  const root=add(.5,.69,c.letter,'root',{midi:bassMidi(c.root,note.midi),t,d:1.05})
  label(.5,.92,'On '+c.name+' · '+role(c,note.midi),'quiet')
  label(.5,.056,'Held note','quiet')
  for(const [i,k] of s.homes.entries()){
    const x=i ? .83 : .17
    const square=add(x,.69,k.tonic,'home',{...bass(k.end,note.midi),t:t+1.05,d:1.68},{side:i,active:i===side})
    lines.push({x1:finger.x,y1:finger.y,x2:square.x,y2:square.y,
      bend:[finger.x,.5275,square.x,.4225],role:i===side?'home':'quiet',side:i})
    covered.push({x,y:.92,text:'Ending '+(i+1),role:'title'})
    label(x,.92,k.title,'title')
    label(x,.285,k.degree.label+(k.degree.inScale?'':'*'),'degree')
  }
  const neck=[{id:finger.id,...note,name:finger.name},
    ...s.homes.map((k,i)=>({id:i+2,...k.target,name:k.tonic}))]
  neck.push({id:root.id,...landing(note,c.root,s.tuning,s.limit),name:c.letter})
  // A slash bass can differ from the chord root. Give the root its actual
  // octave when it was voiced above that bass.
  if(c.root!==c.bass) root.midi=mod(note.midi)===pc(c.letter)?note.midi:48+mod(c.root-48)
  return {title:'One note, two homes',key:h.tonic,question:'Which ending sounds like home?',
    ...parts,pieces,lines,labels,covered,neck,play}
}

// One continuous attack across both alternatives. The upper backing drops out
// after the hinge, so only one bass event changes. Swap the order freely.
export function compare(s,side) {
  const play=score(s,side,'swap')
  const last=play.at(-1)
  last.d=1.34
  play.push({...last,...bass(s.homes[1-side].end,s.note.midi),t:last.t+last.d})
  play[0].d=last.t+2*last.d
  return play
}

// The printed close is a pitch-class comparison. A common pitch may appear
// in a different octave when it passes between the bass and the upper parts.
export function inside(s,side){
  const h=s.homes[side], before=s.lead.at(-1), last=h.end
  const shared=last.tones.filter(p=>before.tones.includes(p))
  const arrive=last.tones.filter(p=>!before.tones.includes(p))
  const names=ps=>ps.map(p=>degree(h,p).name).join(' · ')
  const reply=role(last,s.note.midi)
  const words=[
    shared.length?'Both chords contain '+names(shared)+'.':'The two chords share no chord tones.',
    arrive.length?'New in '+last.name+' — '+names(arrive)+'.':'',
    reply==='outside the chord'?h.degree.name+' adds a note beyond the triad.':h.degree.name+' is its '+reply+'.'
  ].filter(Boolean).join(' ')
  const chords=[...s.lead,last].map(c=>({
    name:c.name,role:role(c,s.note.midi),
    sound:[pluck(s.note,0,1.66),...stack(c,.12,1.54,s.note.midi)]
  }))
  return {words,chords}
}

// The converse experiment. Keep the home bass and move only the finger.
// Offer it just when this note distinguishes the two parallel scales.
export function colour(s,side) {
  const h=s.homes[side], d=h.degree
  const pair={
    major:[2,'minor'], minor:[5,'dorian'], dorian:[5,'minor'],
    phrygianDominant:[2,'phrygian'], lydian:[3,'major'],
    harmonicMinor:[6,'minor'], phrygian:[1,'minor'], mixolydian:[6,'major']
  }[h.mode]
  const [index,mode]=pair
  if(h.steps[index]!==d.n) return null
  const old=scale(h.tonic,mode)
  const from=landing(s.note,old.pcs[index],s.tuning,s.limit)
  if(Math.abs(from.midi-s.note.midi)!==1) return null
  const low=bassMidi(h.root,Math.min(from.midi,s.note.midi))
  const plan=[{kind:'bass',name:h.tonic,midi:low,t:0,d:2,level:.5},pluck(from,.03,.94),pluck(s.note,1,1)]
  return {plan,button:old.names[index]+' → '+d.name,
    words:'Now keep the bass. '+old.title+' has '+old.names[index]+'. '+h.title+' has '+d.name+'.'}
}
