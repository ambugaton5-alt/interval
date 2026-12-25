// Independent expectations from the printed numerals, chord intervals and
// Classic's practice.js (LV, IV_QUAL). No band, browser, saves or recordings.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import engines from '../tools/engines.cjs'
import {chord,chordName,role,study,picture,score,qualities,keys,modes} from './index.js'
import {address,listen,topics} from './addresses.js'

const {songs}=await engines.load('songs')
const read=name=>JSON.parse(readFileSync(new URL('../../../../'+name+'.json',import.meta.url)))
const tracks=read('tracks-v2').tracks, eq=assert.deepEqual
const open=[64,59,55,50,45,40], letters='CDEFGAB', white=[0,2,4,5,7,9,11]
const wrap=n=>(n+120)%12, pitches=ns=>ns.map(wrap)
function pitch(name){
  assert.match(name,/^[A-G](?:♯*|♭*)$/)
  return wrap(white[letters.indexOf(name[0])]+(name.length-1)*(name[1]==='♭'?-1:1))
}
function spelled(key,offset,midi){
  const letter=letters[(letters.indexOf(key[0])+offset+7)%7]
  for(const sign of ['','♭','♯','♭♭','♯♯','♭♭♭','♯♯♯']) if(pitch(letter+sign)===wrap(midi)) return letter+sign
  assert.fail([key,offset,midi].join(' '))
}
const scales={major:'2212221',minor:'2122122',dorian:'2122212',lydian:'2221221',
  phrygianDominant:'1312122',harmonicMinor:'2122131',mixolydian:'2212212',phrygian:'1222122'}
const titles={major:'major',minor:'natural minor',dorian:'Dorian',lydian:'Lydian',
  phrygianDominant:'Phrygian dominant',harmonicMinor:'harmonic minor',mixolydian:'Mixolydian',phrygian:'Phrygian'}
function steps(mode){
  let n=0
  return [...scales[mode]].map(step=>{const last=n; n+=Number(step); return last})
}
const chroma=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7']
const degreeName=(key,midi)=>spelled(key,Number(chroma[wrap(midi-pitch(key))].at(-1))-1,midi)
const sort=a=>[...a].sort((a,b)=>a-b)
const unique=a=>sort(new Set(a))
function fret(p,midi,tuning=open){
  assert.ok(Number.isInteger(midi) && Number.isInteger(p.fret) && p.fret>=0 && p.fret<=22)
  eq(tuning[p.string-1]+p.fret,midi)
  eq(p.midi,midi)
}
function audio(notes,tuning=open){
  assert.ok(notes.length)
  for(const n of notes){
    assert.ok(Number.isInteger(n.midi) && n.midi>=0 && n.midi<=127)
    assert.ok(Number.isFinite(n.t+n.d) && n.d>0 && n.t>=0 && n.level>0 && n.level<=1)
    if(n.kind==='finger') fret(n,n.midi,tuning)
    else if(n.kind==='bass') eq(pitch(n.name),wrap(n.midi))
    else eq(n.kind,'harmony')
  }
}

// Construct each quality by scale degrees, keeping the written extensions.
const recipes={
  '':'3 5', m:'b3 5', '5':'5', '7':'3 5 b7', m7:'b3 5 b7', maj7:'3 5 7', mmaj7:'b3 5 7',
  '°':'b3 b5', '°7':'b3 b5 bb7', 'm7♭5':'b3 b5 b7', '+':'3 #5', aug7:'3 #5 b7', sus2:'2 5', sus4:'4 5',
  '7sus4':'4 5 b7', '6':'3 5 6', m6:'b3 5 6', '6/9':'3 5 6 9', add9:'3 5 9', madd9:'b3 5 9',
  '9':'3 5 b7 9', m9:'b3 5 b7 9', maj9:'3 5 7 9', '7♭9':'3 5 b7 b9', '7♯9':'3 5 b7 #9',
  'maj7♯11':'3 5 7 #11', '13':'3 5 b7 9 13', m11:'b3 5 b7 9 11'
}
const functions={1:'root',2:'major second',b3:'minor third',3:'major third',4:'perfect fourth',b5:'diminished fifth',
  5:'perfect fifth','#5':'augmented fifth',6:'major sixth',bb7:'diminished seventh',b7:'minor seventh',7:'major seventh',
  b9:'flat ninth',9:'ninth','#9':'sharp ninth',11:'eleventh','#11':'sharp eleventh',13:'thirteenth'}
function interval(token){
  const [,sign,n]=/^([#b]*)(\d+)$/.exec(token)
  return white[(n-1)%7]+12*Math.floor((n-1)/7)+sign.length*(sign[0]==='b'?-1:1)
}
const notes=q=>('1 '+recipes[q]).split(' ')
const offsets=q=>notes(q).map(interval)
const twelve='C D♭ D E♭ E F F♯ G A♭ A B♭ B'.split(' ')
eq(Object.keys(qualities).sort(),Object.keys(recipes).sort())
let symbols=0
for(const [quality] of Object.entries(recipes)){
  eq(qualities[quality],offsets(quality))
  for(const key of keys) for(const low of ['',...twelve]){
    const name=key+quality+(low?'/'+low:''), c=chord(name), root=pitch(key)
    eq([c.name,c.letter,c.root,c.quality,c.low,c.bass],[name,key,root,quality,low||key,pitch(low||key)])
    eq(c.tones,pitches(offsets(quality).map(n=>root+n)))
    for(let midi=48;midi<60;midi++){
      const i=c.tones.indexOf(midi-48)
      const wanted=i<0 ? (midi%12===c.bass?c.low:null) : spelled(key,(+notes(quality)[i].replace(/^[#b]+/,'')-1)%7,midi)
      eq(chordName(c,midi),wanted)
      if(i>=0) eq(role(c,midi),functions[notes(quality)[i]],name+' '+midi)
      else if(midi-48!==c.bass) eq(role(c,midi),'outside the chord')
      else eq(role(c,midi),'written bass',name+' '+midi)
    }
    symbols++
  }
}
console.log(symbols,'chord spellings including all slash bass pitches and 12 roles each')

// Derive the harmony directly from tracks-v2. A slash number is measured
// from the key, even after a chromatic root. 69 is one quality.
function roman(token,key){
  const tonic=pitch(key)
  const [upper,lower]=token.split('/'), [,sign,r,tail]=/^([#b]?)([ivIV]+)(.*)$/.exec(upper)
  const number='I II III IV V VI VII'.split(' ').indexOf(r.toUpperCase())+1
  assert.ok(number>0)
  const root=wrap(tonic+interval(sign+number)), bass=lower?wrap(tonic+interval(lower)):root
  const quality=({'69':'6/9','ø7':'m7♭5','°7':'°7','5':'5'})[tail] ??
    ((r===r.toLowerCase()?'m':'')+tail.replace('#','♯').replace('b','♭'))
  // Stage prints the tritone power chord as a flat fifth.
  const letter=spelled(key,token==='#IV5'?4:number-1,root)
  const name=letter+quality+(lower?'/'+spelled(key,Number(lower.at(-1))-1,bass):'')
  return {name,root,bass,quality,tones:pitches(offsets(quality).map(n=>root+n))}
}
function backing(plan,expected,held,tuning=open){
  audio(plan,tuning)
  const stacks=[]
  for(const n of plan){
    if(n.kind==='finger') continue
    if(n.kind==='bass') stacks.push([])
    stacks.at(-1).push(wrap(n.midi))
  }
  eq(stacks.length,expected.length)
  for(const [i,{bass,tones}] of expected.entries()){
    eq(stacks[i][0],bass)
    eq(sort(stacks[i].slice(1)),sort(tones.filter(p=>p!==bass && p!==held)))
  }
}
eq(tracks.length,96)
let windows=0, split=0, inversions=0, nonChordBass=0
const fitCounts=[0,0,0]
for(const track of tracks){
  const song=songs.read(track), key=track.key.tonic, mode=track.key.mode, root=pitch(key)
  song.events=song.sections.flatMap(section=>section.bars.flat())
  const events=track.sections.flatMap(section=>section.roman.trim().split(/[\s|]+/).flatMap(bar=>{
    const tokens=bar.split(',')
    split+=tokens.length-1
    return tokens.map(t=>roman(t,key))
  }))
  eq(events.length,song.events.length,track.id)
  const before=JSON.stringify(song)
  for(const [pos,event] of events.entries()){
    const expected=pos?[events[pos-1],event]:[event]
    const string=1+pos%6, isPedal=!event.tones.includes(event.bass)
    const fretNo=isPedal?wrap(event.bass-open[string-1]):pos%23, midi=open[string-1]+fretNo
    if(isPedal) nonChordBass++
    else if(event.bass!==event.root) inversions++
    const options={song,pos,key,mode,string,fret:fretNo}
    const s=study(options)
    assert.ok(s.fromSong)
    fret(s.note,midi)
    eq(s.lead.map(({name,root,bass,quality,tones})=>({name,root,bass,quality,tones})),expected,track.id+' '+pos)
    eq(s.lead.map(c=>c.name),song.events.slice(Math.max(0,pos-1),pos+1).map(e=>e.name))
    for(const c of s.lead){eq(pitch(c.letter),c.root); eq(pitch(c.low),c.bass)}
    const plan=score(s)
    eq(plan.filter(n=>n.kind==='finger').length,1)
    fret(plan[0],midi)
    backing(plan,expected,wrap(midi))
    // Check both the suggested relative home and an unrelated centre, so
    // all of "neither", "one" and "both" must actually occur.
    const other=twelve[(root+1)%12]
    for(const trial of [s,study({...options,second:{key:other,mode}})]){
      const collection=pitches(steps(mode).map(n=>root+n))
      const pcs=[collection,trial===s?collection:pitches(collection.map(n=>n+1))]
      const outside=pcs.map(pool=>unique(expected.flatMap(c=>[c.bass,...c.tones]).filter(p=>!pool.includes(p))))
      const fits=outside.filter(missing=>!missing.length).length
      fitCounts[fits]++
      eq(trial.shared,fits===2)
      for(const [i,h] of trial.homes.entries()){
        eq(sort(h.pcs),sort(pcs[i]))
        eq(sort(h.out),outside[i])
        const page=picture(trial,i)
        const fit=page.sentences[1]
        eq(fit.includes('Both homes fit'),fits===2)
        if(fits===2) assert.ok(fit.includes(expected.map(c=>c.name).join(' → ')),fit)
        for(const [j,missing] of outside.entries()){
          const home=trial.homes[j], prefix=home.title+' leaves out '
          eq(fit.includes(prefix),missing.length>0,fit)
          if(missing.length) eq(fit.split(prefix)[1].split('.')[0].split(', ').sort(),
            missing.map(p=>degreeName(home.tonic,p)).sort(),fit)
        }
        if(isPedal) assert.ok(page.sentences[0].includes('written bass'))
        for(const n of page.neck){fret(n,n.midi); eq(pitch(n.name),wrap(n.midi))}
        const diamond=page.pieces.find(p=>p.role==='root')
        eq(pitch(diamond.name),event.root)
        eq(wrap(diamond.midi),event.root)
        const triad=[0,2,4].map(j=>wrap(h.root+steps(h.mode)[j]))
        backing(page.play,[...expected,{bass:h.root,tones:triad}],wrap(midi))
      }
    }
    windows++
  }
  eq(JSON.stringify(song),before)
  for(const pos of [-1,song.events.length,.5]) assert.throws(()=>study({song,pos}),RangeError)
}
assert.ok(split && inversions && nonChordBass && fitCounts.every(Boolean))
console.log(tracks.length,'tracks,',windows,'windows,',split,'within-bar changes,',inversions,'inversions,',nonChordBass,'other slash basses')
console.log('Homes fitting every chart pitch (neither / one / both):',fitCounts.join(' / '))

// Enumerate links in the actual readings and glossary independently of
// address(). Requiring an explicit inventory catches silently dropped links.
const live=[...new Set([...JSON.stringify([read('content-text').bodies,read('terms').t])
  .matchAll(/#\/practice\/hear-(?:degree|interval|chords)[^"\\<>\s]*/g)].map(m=>m[0]))]
const path=kind=>'#/practice/hear-'+kind
const corpus={
  degree:['','level=1','level=2','level=4'],
  chords:['level=1','level=5','only=maj,min','only=maj,min,dim','only=maj,aug','only=maj,min,dom7','only=maj7,dom7,m7','only=maj,sus4'],
  interval:['','level=2','only=1,2','only=3,4','only=5,7','only=5,6,7','only=10,11']
}
eq(live.sort(),Object.entries(corpus).flatMap(([k,params])=>params.map(p=>path(k)+(p?'?'+p:''))).sort())
const qualitiesById={maj:['','major'],min:['m','minor'],dim:['°','diminished'],aug:['+','augmented'],
  sus4:['sus4','suspended fourth'],dom7:['7','dominant seventh'],maj7:['maj7','major seventh'],m7:['m7','minor seventh']}
const allIntervals=Array.from({length:12},(_,i)=>i+1)
const levels={
  degree:[[0,1,2],'homes',[0,2,4],[0,1,2,3,4,5,6],Array.from({length:12},(_,i)=>i),null],
  interval:[[3,4,7,12],[3,4,8,9],allIntervals,allIntervals,[3,4,5,7,8,9,12]],
  chords:[['maj','min'],['maj','min','dim','aug'],['dom7','maj7','m7'],Object.keys(qualitiesById),null]
}
const routes=new Map()
for(const [kind,sets] of Object.entries(levels)){
  for(const [i,choices] of sets.entries()){
    const level=i+1, hash=path(kind)+'?level='+level
    const expected=!choices?null:choices==='homes'?{kind:'homes'}:{kind,level,choices}
    eq(address(hash),expected,hash)
    eq(address(hash.slice(1)+'&today=1'),expected)
    if(i===0) eq(address(path(kind)),expected)
    if(expected && expected.kind!=='homes') routes.set(hash,address(hash))
  }
  for(const invalid of ['level=0','level=1.5','level=100','level=x','only=','set=other','only=bogus'])
    eq(address(path(kind)+'?'+invalid),null)
}
eq(topics.map(t=>t[1]),['',...routes.keys()])
for(const hash of live.filter(q=>q.includes('only='))){
  const [prefix,value]=hash.split('?only='), kind=prefix.split('-').at(-1), raw=value.split(',')
  const choices=kind==='interval'?raw.map(Number):raw
  eq(address(hash),{kind,level:1,choices},hash)
  routes.set(hash,address(hash))
}
eq(live.filter(q=>!address(q)),['#/practice/hear-chords?level=5'])
eq(address('#/practice/hear-degree?only=1,2'),null)
eq(address('#/practice/hear-interval?only=1,13'),null)
eq(address('#/practice/hear-chords?only=maj,m9'),null)
eq(address('#/practice/play-back'),null)
assert.throws(()=>listen(study(),address('#/practice/hear-degree?level=2'),0),RangeError)
console.log(live.length,'corpus addresses,',live.filter(q=>address(q)).length,'covered, 1 deferred (hear-chords level 5)')

const sizes=['','minor second','major second','minor third','major third','perfect fourth',
  'tritone','perfect fifth','minor sixth','major sixth','minor seventh','major seventh','octave']
const ordinals=['root','second','third','fourth','fifth','sixth','seventh']
const tunings=[open,[64,59,55,50,45,38],[62,57,53,48,43,38],[62,57,53,48,43,36],[...open,35],[...open,35,30]]
const midis=plan=>plan.map(n=>n.midi)
let trials=0
function checkRoute(s,key,mode,route){
  const {kind,level,choices}=route, {tuning}=s, root=48+pitch(key)
  const scale=steps(mode).map(n=>root+n)
  for(const down of kind==='interval' && level===4?[false,true]:[false]){
    for(const [i,pick] of choices.entries()){
      const q=listen(s,route,i,down)
      eq(q.kind,kind)
      eq(q.anchor,key)
      audio(q.cue,tuning)
      audio(q.extra,tuning)
      assert.ok(q.extra.every((n,j,a)=>n.kind==='finger' && (!j || n.t>a[j-1].t)))
      fret(q.origin,root+(down?12:0),tuning)
      if(kind==='degree'){
        const goal=level===5?root+pick:scale[pick], label=chroma[goal-root]
        fret(q.target,goal,tuning)
        eq(q.name,degreeName(key,goal))
        eq(q.answer,q.name+' · '+label+' in '+key+' '+titles[mode])
        const cadence=[0,3,4,0].map(j=>({bass:wrap(scale[j]),tones:pitches([j,j+2,j+4].map(k=>scale[k%7]))}))
        backing(q.cue,cadence,null,tuning)
        eq(q.cue.filter(n=>n.kind==='finger').length,1)
        eq(q.cue.at(-1).midi,goal)
        assert.ok(q.cue.slice(0,-1).every(n=>n.t+n.d<q.cue.at(-1).t))
        const k=scale.indexOf(goal)
        const way=k<0?[goal,goal-root<=6?root:root+12]:k<=3?scale.slice(0,k+1).reverse():[...scale.slice(k),root+12]
        eq(midis(q.extra),way)
        eq(q.reason.startsWith('Outside'),k<0)
        assert.ok(q.reason.endsWith(way.map(m=>degreeName(key,m)).join(' → ')))
      }else if(kind==='interval'){
        const sign=down?-1:1, start=down?root+12:root, goal=start+sign*pick
        const letter=pick===12?7:Number(chroma[pick].at(-1))-1
        const name=spelled(key,letter*sign,goal), together=level===5
        fret(q.target,goal,tuning)
        eq(q.name,name)
        eq(q.answer,key+(together?' + ':' → ')+name+' · '+sizes[pick])
        assert.ok(q.reason.startsWith(pick+(pick===1?' semitone':' semitones')+(down?' down':' up')))
        eq(midis(q.cue),[start,goal])
        eq(midis(q.extra),[goal,start])
        eq(q.cue[0].t===q.cue[1].t,together)
        if(together) assert.notEqual(q.origin.string,q.target.string)
      }else{
        const [suffix,title]=qualitiesById[pick], tones=offsets(suffix).map(n=>n+root)
        const names=notes(suffix).map((token,j)=>spelled(key,Number(token.at(-1))-1,tones[j]))
        fret(q.target,tones.at(-1),tuning)
        eq(q.name,names.at(-1))
        eq(q.answer,key+suffix+' · '+title)
        eq(new Set(q.cue.map(p=>p.string)).size,tones.length)
        eq(midis(q.cue),tones)
        eq(midis(q.extra),tones)
        assert.ok(q.cue.every(n=>n.t<.06 && n.d>1))
        assert.ok(q.reason.startsWith(names.join(' · ')+'.'))
        for(const [j,n] of tones.entries()) if(j){
          const fact=pick==='sus4' && j===1?'third is replaced by a fourth':ordinals[2*j]+' is '+(n-root)+' semitones above the root'
          assert.ok(q.reason.includes(fact),q.reason)
        }
      }
      trials++
    }
  }
}
eq(Object.keys(modes).sort(),Object.keys(scales).sort())
for(const [j,tuning] of tunings.entries()) for(const [i,key] of keys.entries()) for(const mode of Object.keys(scales)){
  const s=study({key,mode,tuning,string:tuning.length,fret:(i+5*j)%23})
  for(const route of routes.values()) checkRoute(s,key,mode,route)
}
console.log(trials,'classic choices including both directions across',keys.length,'keys,',Object.keys(scales).length,'modes and',tunings.length,'tunings')

// All nonempty subsets, not just the ones used by today's library.
let filters=0
const example=study()
for(const [kind,items] of [['interval',allIntervals],['chords',Object.keys(qualitiesById)]])
  for(let mask=1;mask<(1<<items.length);mask++){
    const choices=items.filter((_,i)=>mask&(1<<i))
    const route=address(path(kind)+'?only='+choices.join(','))
    eq(route,{kind,level:1,choices})
    checkRoute(example,'D','dorian',route)
    filters++
  }
console.log(filters,'additional subset checks,',trials,'complete cue and explanation plans checked in total')
