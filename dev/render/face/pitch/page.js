import * as model from '../model.js'
import { keyOf, makeKey, nameOf } from '../kit.js'
import { identify } from '../chord/name.js'
import { keys } from '../pictures/far-ink.js'
import { study, words } from './studies.js'
import { arrange, recording, pitchName, frequency } from './music.js'
import { paper, role } from './paper.js'
import { player } from './listen.js'

export const entry={
  id:'pitch',name:'Notes and their names',subject:'The neck',terms:words,studies:words.slice(1),
  ask:'Why do seven letters need twelve frets?',
  words:'Sharp flat natural chromatic accidentals register enharmonic timbre tone colour octave number pitch frequency hertz A440 concert pitch'
}
export const thumbnail='<svg class="thumb" viewBox="0 0 168 60" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 16H146M22 44H146M50 10v12m17-12v12m17-12v12m17-12v12m17-12v12M50 38v12m17-12v12m17-12v12m17-12v12m17-12v12"/></g><circle cx="67" cy="16" r="5" fill="currentColor"/><path fill="#388665" d="M80 38h8l3 6-3 6h-8l-3-6z"/></svg>'
const links={
  'note-name':['octave','sharp','flat','chromatic'],
  sharp:['flat','natural','enharmonic','semitone'],
  flat:['sharp','natural','enharmonic','semitone'],
  natural:['accidental','sharp','flat'],
  accidental:['natural','key-signature','chromatic'],
  enharmonic:['interval-quality','key-signature','pitch-class'],
  chromatic:['semitone','note-name','diatonic'],
  'octave-number':['octave','pitch','register'],
  register:['voicing','octave-number','timbre'],
  timbre:['overtone','frequency','pitch'],
  frequency:['pitch','octave','timbre']
}
const match=(p,s,f)=>p.stop?.s===s && p.stop?.f===f

export function pitch(P,K) {
  const {el}=P
  return function open(o={}) {
    const word=words.find(w=>w===(o.term??o.to))??words[0]
    const tone=word==='timbre'||word==='frequency'
    let it,tonic,page,selected,chords=[],song=null,alternate=false,seen=!!o.seen,message='',custom=false
    const ear=player(P,()=>{message='The recording didn’t load. Try Hear it again.'; P.redraw()})
    let stringView=false
    const layout=g=>paper(g,P,K,{page,seen,selected,stringView})
    const notes=()=>page.columns.flat()
    const chosen=()=>notes().find(p=>p.id===selected)
    const key=()=>makeKey(tonic,'major')
    const spot=p=>p.full+'  ·  '+frequency(p.midi)+(p.stop?'  ·  String '+(it.n-p.stop.s)+', fret '+p.stop.f:'')
    function prepare() {
      page=arrange(it,word,study(word,tonic,alternate),song)
      selected=page.columns[page.focus].at(-1).id
      message=''
      custom=false
      stringView=false
    }
    function reset(reveal) {
      ear.stop()
      song=null
      alternate=false
      seen=reveal
      prepare()
      P.redraw()
    }
    function listen() {
      const events=recording(page)
      if (!song) return ear.play(events)
      // Borrow the actual voicing, then leave clear air before the example.
      const chord=song.notes.map(({s,f,n},j)=>({id:20+j,midi:n,s,f,t:0,d:1.08}))
      ear.play([...chord,...events.map(e=>({...e,t:e.t+1.45}))])
    }
    function play() { if (ear.busy) ear.stop(); else listen() }
    function compare(next) {
      alternate=next
      prepare()
      P.redraw()
      listen()
    }
    function pick(id) {
      const group=id>=20?page.columns[(id-20)%page.columns.length]:null
      const p=group?group.at(-1):notes().find(p=>p.id===id)
      if (!p) return
      if (seen) {
        selected=p.id
        message=''
        P.redraw()
      }
      if (!group) return ear.play(recording(page,id))
      ear.play(recording(page).filter(e=>group.some(n=>n.id===e.id)).map(e=>({...e,t:0})))
    }
    function own(i) {
      ear.stop()
      const {tonic:home,scale}=P.songAt()?.song.key??{}
      if (home && home!==tonic) P.change({tonic:home})
      const chord=chords[i]
      if (!chord) return
      const sorted=chord.notes.slice().sort((a,b)=>a.n-b.n)
      const root=P.chord(chord.symbol)?.pc
      const read=identify(sorted.map(p=>p.n),root,tonic)
      song={index:i,name:chord.name,root,scale,notes:sorted.map((p,j)=>({...p,name:read.labels[j]}))}
      seen=true
      alternate=false
      prepare()
      P.redraw()
      listen()
    }
    function take() {
      const custom=notes().map(p=>(p.midi-P.homePc()+12)%12)
      P.take({tonic,scale:'major',custom,labels:'notes',octaves:false})
    }
    function onString(s,f) {
      const m=it.midi[s]+f, name=nameOf(key(),m%12)
      if (seen && tone) {
        // The tapped fret is the reference even when the higher octave
        // goes beyond the end of the instrument.
        song=null
        custom=true
        const base=study(word,tonic)
        const columns=base.columns.map(({voice},i)=>({notes:[m+(word==='frequency'?12*i:0)],names:[name],voice}))
        const answer=word==='frequency'?'This fret sounds '+pitchName(name,m)+' at '+frequency(m)+'. One octave up, the vibration is twice as fast.':
          'Both plucks sound '+pitchName(name,m)+'. Listen to the high harmonics come forward near the bridge.'
        page=arrange(it,word,{...base,columns,answer})
        // Keep a tapped octave on the chosen string whenever both
        // pitches fit, even if another string would need fewer frets.
        for (const p of notes()) {
          const fret=f+p.midi-m
          if (fret<=it.frets) p.stop={s,f:fret,midi:p.midi}
        }
        selected=1
        message=''
        P.redraw()
        return listen()
      }
      const p=notes().find(n=>match(n,s,f))
      if (p && !tone) return pick(p.id)
      if (seen) {
        message=spot({full:pitchName(name,m),midi:m,stop:{s,f}})
        P.redraw()
      }
      ear.stop()
      K.sing(s,f)
    }
    function guidance() {
      if (tone) return 'Try the same comparison from any fret.'
      if (word==='register') return 'Press a row heading for the chord, or a note for one voice.'
      if (word==='enharmonic') return 'Press each name and watch the fret below.'
      return 'Press a note or try a fret on your instrument.'
    }
    function reach() {
      if (page.absent.length) {
        const missing=page.absent.map(c=>c.map(p=>p.full).join(' · ')).join(' and ')
        const why=word==='register'?'No comfortable grip here':'Outside this neck’s range'
        return why+(seen?' for '+missing:'')+'. You can still hear the example.'
      }
      if (!page.shift) return ''
      const n=Math.abs(page.shift)/12
      return 'Moved the whole example '+(page.shift>0?'up ':'down ')+(n===1?'one octave':n+' octaves')+' to fit this tuning.'
    }
    const me={
      id:entry.id,kind:'idea',name:entry.name,labels:null,total:1,spill:true,
      least:()=>P.instrument().frets,side:()=>0,tall:(k,u)=>64*k+6*u,
      get busy(){return ear.busy},
      begin:()=>({tab:'neck',show:'root',labels:'notes',box:null,from:null,to:null,octaves:false,
        tonic:o.term?'C':(o.tonic??'C'),scale:'major'}),
      fresh(){seen=false; song=null; alternate=false; prepare()},
      scene(st) {
        const rig=model.instrument(st)
        if (it!==rig || tonic!==st.tonic) {
          it=rig
          tonic=st.tonic
          song=null
          chords=P.chords()
          prepare()
        }
        const base=model.scene(model.clean({...st,tab:'neck',box:null,show:'root',octaves:false}))
        const active=chosen(), placed=new Map()
        for (const p of [active,...notes()]) {
          if (!p.stop) continue
          const {s,f}=p.stop, id=keyOf(s,f)
          if (placed.has(id)) continue
          if (!seen && p.i>0 && !(word==='note-name'&&p.i===page.columns.length-1)) continue
          const hide=!seen && (word==='enharmonic'||p.i>0)
          const hot=seen && (p.id===selected||word==='register'&&p.i===active.i)
          placed.set(id,{...p.stop,name:p.name,label:hide?'?':p.name,degree:'',solid:hot||!seen&&p.i===0,
            role:hide?'tone':role(page,p,P.homePc()),dim:false})
        }
        return {...base,notes:[...placed.values()],title:entry.name,caption:'',ink:[],plays:[],ahead:[],key:[]}
      },
      loose:g=>layout(g).pieces,drawn:g=>layout(g).out,
      draw(g,svg){keys(svg,layout(g).hits,pick)},
      spot:()=>null,
      touch(s,f,asking) {
        if (s<0||s>=it.n||f<Math.max(it.capo,it.starts[s])||f>it.frets) return false
        if (!asking) onString(s,f)
        return true
      },
      echo(into) {
        ear.echo(into)
        for (const p of notes()) if (p.stop) {
          const a=keyOf(p.stop.s,p.stop.f), b=keyOf(15,p.id)
          into[a]=Math.max(into[a],into[b])
        }
      },
      play,stop:ear.stop,end:ear.stop,
      words() {
        me.selection={seen}
        const option=page.option, warning=reach()
        return [K.head('picture',entry.name),el('h1',{},page.title),
          el('p.read.ask',{},seen?page.answer:page.question),
          el('div.keys',{},K.playKeyOf(ear.busy,song?'Hear chord and example':'Hear example',play),
            seen?K.key('Ask again',()=>reset(false)):K.key('Show me',()=>reset(true))),
          el('div.more_',{},chords.length?K.key('Open song',()=>own(song?.index??0),{'data-k':'iover'}):null,
            K.key('On the neck',take,{'data-k':'itake'})),K.homes(me),
          el('p.note',{},'Home is ',K.homeKey(me),'. ',seen?guidance():'Listen before you turn the answer over.'),
          warning?el('p.note',{},warning):null,
          seen||message?el('p.told',{role:'status'},message||spot(chosen())):null,
          song?K.swap('Song',chords.map((c,i)=>[i,c.name]),song.index,own):null,
          seen && tone?K.swap('View',[[true,'String'],[false,'Wave']],stringView,v=>{stringView=v; P.redraw()}):null,
          seen && option?K.swap('Compare',option.map((name,i)=>[!!i,name]),alternate,compare):null,
          seen && word==='register'?el('div.keys',{},K.key('Lower chord',()=>pick(20)),K.key('Higher chord',()=>pick(21))):null,
          seen && (song||alternate||custom)?el('div.more_',{},K.key('Reset example',()=>reset(true))):null,
          seen && ['sharp','flat','frequency'].includes(word)?
            el('div.more_',{},el('button.link',{'data-k':'itune',on:()=>window.stage.goTo('#/tuner',{title:entry.name})},'Tuner')):null,
          seen?K.words(links[word]):null]
      }
    }
    return me
  }
}
