import * as model from '../model.js'
import * as sound from '../sound.js'
import { keyOf, makeKey, nameOf, mod, ascii } from '../kit.js'
import { keys } from '../pictures/far-ink.js'
import { player } from '../pitch/listen.js'
import { pitchName } from '../pitch/music.js'
import { study, words } from './studies.js'
import { borrow, arrange } from './music.js'
import { place } from './hand.js'
import { recording, idFor, partIndex } from './listen.js'
import { paper, roleAt } from './paper.js'

export const entry={
  id:'harmony',subject:'Harmony',name:'Reading the changes',terms:words,studies:words.slice(1),
  ask:'Which part comes back when the chords move on?',
  words:'Roman numerals Nashville number system chord function vamp ostinato ground bass rhythm changes gospel harmony'
}
export const thumbnail='<svg class="thumb" viewBox="0 0 168 60" aria-hidden="true"><path d="M14 37H52L63 23H101L112 37H151M84 7v46" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="10" y="32" width="10" height="10" fill="#4574ae"/><path d="M63 16l7 7-7 7-7-7zM150 30l7 7-7 7-7-7z" fill="#b96538"/><circle cx="101" cy="23" r="5" fill="currentColor"/></svg>'
const links={
  'roman-numerals':['nashville','scale-degree','chord-quality','chord-progression'],
  nashville:['roman-numerals','transposition','diatonic'],
  'chord-function':['tonic','subdominant','dominant','cadence'],
  vamp:['dorian','ostinato','chord-progression'],
  ostinato:['vamp','ground','pedal-point'],
  ground:['ostinato','bass-note','lament-bass','pedal-point'],
  'rhythm-changes':['aaba','turnaround','bridge','dominant-seventh'],
  gospel:['passing-chord','plagal-cadence','diminished-seventh','slash-chord']
}
const tonics='C Db D Eb E F Fs G Ab A Bb B'.split(' ')

// A player who can't hold a complete grip can still follow a single part.
// Move the entire strand by an octave if the instrument needs it.
function single(it,page,part) {
  if (part==='all' || !page.broken && page.columns.every(c=>c.hand)) return page
  const line=page.columns.map(c=>[c.notes[partIndex(c,part)]])
  const {hands,shift}=place(it,line,{locked:true})
  return {...page,solo:true,shift:page.shift+shift,columns:page.columns.map((c,i)=>{
    const j=partIndex(c,part), hand=hands[i] && []
    if (hand) hand[j]=hands[i][0]
    return {...c,notes:c.notes.with(j,c.notes[j]+shift),hand}
  })}
}

export function harmony(P,K) {
  const {el}=P
  return function open(o={}) {
    const word=words.find(w=>w===(o.term??o.to))??words[0]
    const lines=word==='ground'||word==='ostinato'
    const numbers=word==='nashville'||word==='roman-numerals'
    const parts=lines?[['all','Both'],['top','Top'],['bass','Bass']]:
      word==='rhythm-changes'?[['all','Chords'],['mark','Thirds']]:
      word==='chord-function'||word==='vamp'?[['all','Chords'],['top','Top'],['bass','Bass']]:
        [['all','Chords'],['bass','Bass']]
    let tonic,it,score,page,selected,seen=true,alt=false,part='all',song=null,mine=false
    let last=-1,following=false,release=0,message=''
    let targets='',firstTarget
    const ear=player(P,()=>{message='The sound didn’t load. Try Hear it again.'; P.redraw()})
    const layout=g=>paper(g,P,K,{page,selected,seen,part})
    function prepare() {
      const onSong=mine && song && borrow(word,tonic,song.events,alt)
      if (!onSong) mine=false
      score=arrange(it,onSong||study(word,tonic,alt))
      page=single(it,score,part)
      selected=seen?page.focus:0
      message=''
    }
    function stop() {
      following=false
      // sound.stop lets a sample fade for .24 s. Its last glow mustn't
      // advance the new run past the first attack on a quick restart.
      if (ear.busy) release=(sound.context()?.currentTime??0)+.24
      ear.stop()
    }
    function listen(one=null) {
      stop()
      last=-1
      following=seen && one==null
      ear.play(recording(one==null?page:score,{one,part}))
    }
    function play() { if (ear.busy) stop(); else listen() }
    function reset(reveal) {
      stop()
      mine=alt=false
      part='all'
      seen=reveal
      prepare()
      P.redraw()
    }
    function compare(on) {
      stop()
      alt=on
      prepare()
      P.redraw()
      listen()
    }
    function isolate(id) {
      stop()
      part=id
      page=single(it,score,part)
      message=''
      P.redraw()
      listen()
    }
    function pick(i) {
      if (i>=20) {
        if (seen) isolate(i===20?'bass':'top')
        else listen()
        return
      }
      if (i>=10) i=Number(i===12)
      if (seen) {
        selected=i
        part='all'
        page=score
        message=''
        P.redraw()
      }
      listen(i)
    }
    function own() {
      if (!song) return
      stop()
      const home=song.key.tonic
      if (home!==tonic) P.change({tonic:home})
      alt=false
      part='all'
      seen=mine=true
      prepare()
      if (!mine) message='I can’t read the opening chords of this chart. The example is still here.'
      P.redraw()
      if (mine) listen()
    }
    function transpose() {
      stop()
      P.change({tonic:tonics[mod(P.homePc()+2,12)]})
      seen=true
      prepare()
      P.redraw()
      listen()
    }
    function take() {
      const c=page.columns[selected]
      const dorian=word==='vamp' && !mine
      const key=makeKey(tonic,'major')
      const home=dorian?key.degrees[1]:key.degrees[0]
      const custom=c.notes.filter((_,j)=>part==='all'||partIndex(c,part)===j).map(n=>mod(n-home.pc,12))
      P.take({tonic:ascii(home.sp),scale:dorian?'dorian':'major',custom,labels:'notes',octaves:false})
    }
    function reach() {
      const missing=page.columns.filter(c=>!c.hand)
      if (missing.length) {
        const why=page.solo?'This part runs off the neck':'No comfortable grip'
        const names=[...new Set(missing.map(c=>lines?c.names.join(' + '):c.title))]
        return why+(seen?' for '+names.join(', '):' in this tuning')+'. You can still hear it.'+
          (seen&&!page.solo?' Try a single part.':'')
      }
      if (part==='all' && page.broken) return 'The bass needs a change of string here. Play one part at a time.'
      if (!page.shift) return ''
      const count=Math.abs(page.shift)/12
      return 'Moved '+(page.shift>0?'up ':'down ')+(count===1?'one octave':count+' octaves')+' for this tuning.'
    }
    function report() {
      const c=page.columns[selected], only=partIndex(c,part)
      const notes=c.notes.flatMap((m,j)=>only==null||only===j?[pitchName(c.names[j],m)]:[])
      return (lines?'':c.title+'  ·  ')+notes.join('  ')+(c.omitted?.length?'  ·  Omitted '+c.omitted.join(', '):'')
    }
    const me={
      id:entry.id,kind:'idea',name:entry.name,labels:null,total:1,spill:true,
      least:()=>P.instrument().frets,side:()=>0,tall:(k,u)=>64*k+6*u,
      get busy(){return ear.busy},
      begin:()=>({tab:'neck',show:'root',labels:'notes',box:null,from:null,to:null,octaves:false,
        tonic:o.term?'C':(o.tonic??'C'),scale:'major'}),
      fresh(){stop(); mine=alt=false; part='all'; prepare()},
      scene(st) {
        const rig=model.instrument(st)
        if (it!==rig || tonic!==st.tonic) {
          it=rig
          tonic=st.tonic
          const current=P.songAt()?.song
          song=current?.events.length?current:null
          mine=false
          prepare()
        }
        const base=model.scene(model.clean({...st,tab:'neck',box:null,show:'root',octaves:false}))
        const c=page.columns[selected],only=partIndex(c,part)
        const notes=[]
        c.hand?.forEach((p,j)=>{
          if (only!=null && only!==j) return
          const name=c.names[j],role=roleAt(page,c,j,P.homePc())
          notes.push({...p,name,label:name,degree:'',dim:false,role,solid:j===(only??c.mark)})
        })
        return {...base,notes,title:entry.name,caption:'',ink:[],plays:[],ahead:[],key:[]}
      },
      loose:g=>layout(g).pieces,drawn:g=>layout(g).out,
      draw(g,svg) {
        // Keep a press alive across a change of grip between down and up.
        const {hits}=layout(g), signature=JSON.stringify(hits)
        if (signature===targets && svg.firstChild===firstTarget) return
        keys(svg,hits,pick)
        targets=signature
        firstTarget=svg.firstChild
      },
      spot:()=>null,
      touch(s,f,asking) {
        if (s<0||s>=it.n||f<Math.max(it.capo,it.starts[s])||f>it.frets) return false
        if (!asking) {
          const midi=it.midi[s]+f,c=page.columns[selected],j=c.notes.indexOf(midi)
          const name=c.names[j]??nameOf(makeKey(tonic,'major'),midi%12)
          if (seen && !ear.busy) {
            message=pitchName(name,midi)+'  ·  String '+(it.n-s)+', fret '+f
            P.redraw()
          }
          K.sing(s,f)
        }
        return true
      },
      echo(into) {
        if (!ear.busy) return
        let next=last
        const fading=following && sound.heard()<release
        for (const [i,c] of page.columns.entries()) {
          const only=partIndex(c,part)
          for (let j=0;j<c.notes.length;j++) {
            const id=keyOf(15,idFor(i,j,c.mark))
            if (fading && i || only!=null && j!==only) into[id]=0
            const level=into[id]
            if (level>0) next=Math.max(next,i)
            const bass=word==='ostinato' && j===0
            const first=bass?keyOf(15,idFor(i-i%3,0,c.mark)):id
            if (bass && !following) into[first]=Math.max(into[first],level)
            const p=c.hand?.[j]
            if (p && i===selected) {
              // The bass sounds once under three plucks. Its paper key
              // stays put while the neck follows each new upper note.
              const key=keyOf(p.s,p.f)
              into[key]=Math.max(into[key],following?into[first]:level)
            }
          }
        }
        if (following && next>last) {
          last=next
          // Changing the picture inside the board's own draw would recurse.
          queueMicrotask(()=>{
            if (!following||!ear.busy||next!==last||selected===next) return
            selected=next
            P.redraw()
          })
        }
      },
      play,stop,end:stop,
      words() {
        if (!me.selection && o.compare) me.restoreSelection=()=>{
          alt=true
          prepare()
          P.redraw()
        }
        me.selection={seen,compare:alt}
        const warning=reach()
        const hint=lines?'Press a pair, or listen to each line.':'Press a column to hear it and see its grip.'
        const prompt=el('p.read.ask',{},seen?page.answer:page.question)
        // The Library builds its card after words(). Its suggestions and
        // listening prompts sometimes print the missing numeral or chord.
        if (!seen) queueMicrotask(()=>{
          const card=prompt.parentElement?.querySelector(':scope > .atlas')
          card?.querySelectorAll('.atlas-next,.insong,.sound-word').forEach(node=>node.remove())
        })
        return [K.head('picture',entry.name),el('h1',{},page.title),prompt,
          el('div.keys',{},K.playKeyOf(ear.busy,'Hear example',play),
            null),
          el('div.more_',{},song?K.key('Open song',own,{'data-k':'iover'}):null,
            K.key('On the neck',take,{'data-k':'itake'})),K.homes(me),
          el('p.note',{},word==='vamp'&&!mine?'Parent key is ':'Home is ',K.homeKey(me),'. ',
            seen?hint:'Listen before you turn the answer over.'),
          warning?el('p.note',{},warning):null,
          seen||message?el('p.told',{role:'status'},message||report()):null,
          seen&&page.option?K.swap('Compare',page.option.map((label,i)=>[!!i,label]),alt,compare):null,
          seen?K.swap('Hear',parts,part,isolate):null,
          seen&&numbers&&!mine?el('div.more_',{},K.key('Up a tone',transpose)):null,
          seen&&(mine||alt)?el('div.more_',{},K.key('Reset example',()=>reset(true))):null,
          seen?K.words(links[word]):null]
      }
    }
    return me
  }
}
