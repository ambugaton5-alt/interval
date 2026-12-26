// One note at each change. The same four columns can hold the player's
// line. Nothing leaves the page when the song gets its neck back.
import * as model from '../model.js'
import { keyOf } from '../kit.js'
import { mod, chordName, role } from '../homes/index.js'
import { keys } from '../pictures/far-ink.js'
import { passage, arrange, fits, score, place } from './music.js'
import { ink, paper } from './paper.js'

export const entry = {
  id:'line', subject:'Melody and form', name:'A line follows the chords',
  ask:'How can one note tell you the chord has changed?',
  terms:['melody','chord-tone','target-note','voice-leading'],
  words:'Land with the chord, solo, chord tones, thirds, target notes, follow the changes'
}
export const thumbnail = '<svg class="thumb" viewBox="0 0 168 60" aria-hidden="true"><path d="M24 33L63 15L105 33L144 15" fill="none" stroke="#388665" stroke-width="2"/><g fill="currentColor"><circle cx="24" cy="33" r="4"/><circle cx="105" cy="33" r="4"/><path d="M12 49h24m15 0h24m18 0h24m15 0h24" stroke="currentColor" stroke-width="2"/></g><g fill="#bc662c"><circle cx="63" cy="15" r="5"/><circle cx="144" cy="15" r="5"/></g></svg>'

const note = ({c,p}) => chordName(c,p.midi)
const job = ({c,p}) => role(c,p.midi)
const statement = a => note(a)+' is the '+job(a)+' of '+a.c.name+'.'
const member = (c,midi) => c.tones.includes(mod(midi))
function movement(a,b) {
  const d=b.p.midi-a.p.midi
  if (!d) return 'The pitch stays the same. Listen to what changes underneath.'
  const distance=Math.abs(d), way=d>0?'up':'down'
  const how=distance===1?'a half step':distance===2?'a whole step':distance===12?'an octave':distance+' half steps'
  return note(a)+' goes '+way+' '+how+' to '+note(b)+'.'+
    (member(a.c,b.p.midi)?'':' That new note lets you hear the change to '+b.c.name+'.')
}

export function line(P,K) {
  const {el}=P
  return function open(o={}) {
    const source=P.songAt?.()
    let song=!!source, practice=!!o.practice, help=true, thirds=false
    let revealed=!practice && (!!o.seen || o.step===1 || o.step===2), backing=revealed || practice
    let rig, example, cols, at=0, run=null, told='', error=''
    function prepare(it) {
      rig=it
      try { example=arrange(it,passage(song?source:null)) }
      catch (e) {
        if (!song || !(e instanceof RangeError)) throw e
        song=false
        error='This passage has a chord I can’t read. Try the change from G to C.'
        example=arrange(it,passage(null))
      }
      at=0
      cols=example.map(({c,bars,p},i)=>({c,bars,p:revealed || (!practice&&!i&&example.length>1)?p:null}))
    }
    const next=()=>cols.findIndex(a=>!a.p)
    const done=()=>next()<0
    const focus=()=>run?.index ?? (practice&&!done()?Math.max(0,next()-1):at)
    const layout=g=>paper(g,P,K,cols,focus(),next(),help)
    const hasThirds=()=>cols.every(({c})=>c.tones.some(midi=>fits(c,{midi},true)))
    const position=p=>'string '+(rig.n-p.s)+', fret '+p.f
    function stop(quiet=false) {
      if (!run) return
      run=null
      P.rhythm.stop()
      if (!quiet) P.redraw()
    }
    function start(list,withChords,index=null) {
      stop(true)
      P.open_()
      const {events,length,times}=score(list,withChords)
      const mine=run={index:index??0,melody:list.some(a=>a.p)}
      const plan=pass=>({events:pass?[]:events,length,hits:[],marks:[{t:0,si:0,bi:0}],
        secPerBeat:1,beatsPerBar:4,barSec:4,countIn:0,pass,round:pass})
      const frame=q=>{
        if (run!==mine) return
        if (!q || q.plan.pass || q.beat>=length-.3) return stop()
        const i=index??times.findLastIndex(t=>t<=q.beat)
        if (mine.index!==i) { mine.index=i;P.redraw() }
        P.board().wake()
      }
      const failed=()=>{
        if (run!==mine) return
        told='The players didn’t load. The notes are still here to play.'
        stop()
      }
      // The transport needs its players. The score above supplies every note.
      async function launch() {
        if (!P.ready()) {
          const {open:openPlayers}=await import('../bands.js')
          if (run!==mine) return
          if (!await openPlayers()) return failed()
          if (run!==mine) return
        }
        const form=P.loopOf(list.map(a=>({symbol:a.c.name})),{style:'ballad'})
        if (!await P.rhythm.play(mine,plan,60,frame,form)) failed()
      }
      launch().catch(failed)
      P.redraw()
    }
    function audition(i) {
      if (done()) { at=i;told='' }
      start([{...cols[i],bars:1}],true,i)
    }
    function play() {
      if (run) return stop()
      if (practice && !done()) return audition(next())
      const phrase=done()?cols:example
      start(backing==='chords'?phrase.map(a=>({...a,p:null})):phrase,!!backing)
    }
    function reset(practise,clues=true) {
      stop(true)
      practice=practise
      help=clues
      revealed=false
      backing=practice
      told=''
      prepare(rig)
      P.redraw()
    }
    function show(i=next()) {
      stop(true)
      revealed=backing=true
      at=i
      cols=example.map((a,i)=>cols[i].p ? cols[i] : {...a})
      told=''
      P.redraw()
    }
    function tryAt(p) {
      const i=done()?focus():next(), current=cols[i], c=current.c
      stop(true)
      at=i
      const name=chordName(c,p.midi) ?? P.nameOf(mod(p.midi))
      const aim=practice && thirds
      if (!fits(c,p,aim)) {
        const why=member(c,p.midi) ? 'the '+role(c,p.midi)+' of '+c.name :
          mod(p.midi)===c.bass ? 'the written bass of '+c.name : 'outside '+c.name
        told=name+' is '+why+'. '+(aim ? 'Find the third of '+c.name+'.' :
          'Try landing on '+K.and(c.tones.map(m=>chordName(c,m))).replace(' and ',' or ')+'.')
        return P.redraw()
      }
      current.p=p
      if (!practice && !done()) return show(i)
      told=done()?'':statement(current)
      if (practice && done()) backing=true
      P.redraw()
    }
    function describe() {
      const here=cols[focus()]
      if (!done()) {
        const c=cols[next()].c
        if (practice || cols.length===1) return 'Sing '+(thirds?'the third':'a note')+' of '+c.name+'. Find it on the neck. The chord will wait for you.'
        const first=cols[0]
        return statement(first)+' Sing it, then try a nearby note from '+c.name+' on the neck.'
      }
      return statement(here)+' '+(cols.length===1?'Try another note over the same chord.' :
        focus()?movement(cols[focus()-1],here):movement(here,cols[1]))
    }
    function tryTogether() {
      if (!done() || cols.length<2) return null
      const i=focus()||1, a=cols[i-1], b=cols[i]
      const same=a.c.tones.find(m=>member(b.c,m) && mod(a.p.midi)!==m && chordName(a.c,m)===chordName(b.c,m))
      return same!=null ? 'Try holding '+chordName(a.c,same)+' through '+a.c.name+' and '+b.c.name+'. Both chords have it.' :
        'Sing just the line. Then add the chords and listen for the moment each note settles.'
    }
    const me={
      kind:'idea',id:entry.id,name:entry.name,total:1,labels:null,spill:true,
      get busy(){return !!run}, get practice(){return practice},
      get at(){return practice&&!done()?next():focus()}, line:()=>cols,
      least:()=>rig.frets,side:()=>0,tall:(k,u)=>70*k+6*u,
      begin:()=>({tab:'neck',show:'root',box:null,from:null,to:null,labels:'notes',octaves:false,
        ...(source?source.song.key:{tonic:'G',scale:'major'})}),
      scene(st) {
        const it=model.instrument(st)
        if (it!==rig) prepare(it)
        const base=model.scene(model.clean({...st,tab:'neck',box:null,show:'root',octaves:false}))
        const notes=[]
        const i=focus(), col=cols[i]
        if (col?.p) {
          const name=note(col)
          notes.push({...col.p,name,label:name,role:ink(col,cols[i-1]),solid:true,dim:false,degree:''})
        }
        return {...base,notes,title:entry.name,caption:'',ink:[],plays:[],ahead:[],key:[]}
      },
      loose:g=>layout(g).pieces,drawn:g=>layout(g).out,
      draw(g,svg){keys(svg,layout(g).hits,audition)},
      spot(){return null},
      echo(into) {
        const i=focus(), p=cols[i]?.p
        if (!p) return
        const n=keyOf(p.s,p.f)
        if (run?.melody) into[n]=.9
        if (into[n]) into[keyOf(15,i)]=into[n]
      },
      touch(s,f,asking) {
        const p=place(rig,s,f)
        if (!p) return false
        if (!asking) tryAt(p)
        return true
      },
      play,stop,end:()=>stop(true),
      words() {
        const i=focus(), here=cols[i], complete=done(), c=cols[next()]?.c
        const question=complete ? note(here)+' over '+here.c.name :
          practice || cols.length===1 ? 'What belongs to '+c.name+'?' : 'Where can '+note(cols[0])+' go over '+c.name+'?'
        const hear=complete?'Play':practice?'Hear chord':'Hear the line'
        return [K.head('picture',entry.name),
          el('h1',{},question),el('p.read.ask',{},describe()),
          el('p.told',{role:'status'},told || (here.p ? note(here)+' on '+position(here.p) : '')),
          el('div.keys',{},K.playKeyOf(!!run,hear,play),
            !practice&&!complete ? K.key('Show me',()=>show()) :
            !practice ? K.key('Practice',()=>reset(true)) :
            complete ? K.key('Try again',()=>reset(true,false)) :
            K.key(help?'Hide notes':'Show notes',()=>{help=!help;P.redraw()})),
          complete ? K.swap('Hear',[[false,'Line alone'],[true,'With chords'],['chords','Chords alone']],backing,on=>{
            stop(true);backing=on;play()
          }) : practice&&hasThirds() ? K.swap('Land on',[[false,'Any note in it'],[true,'Thirds']],thirds,value=>{
            if (thirds!==value) { thirds=value;reset(true,help) }
          }) : null,
          complete ? el('p.read.next',{},tryTogether()) : null,
          el('p.note',{},song?'From '+source.song.title+', at a study tempo. ':'G to C, one bar each. ',
            complete?(practice?'Play your line over the chords alone. Press a note on the paper, then a fret, to change it.':'Press a note on the paper to hear it with its chord. Press a fret to change it.'):
            'Press a chord on the paper to hear it.'),
          el('div.more_',{},
            practice || complete ? K.key(practice?'Example':'Ask again',()=>{thirds=false;reset(false)}) : K.key('Practice',()=>reset(true)),
            source && !error ? K.key(song?'G to C':'Open song',()=>{song=!song;thirds=false;reset(practice)}) : null),
          error && el('p.note',{role:'alert'},error),complete?K.words(entry.terms):null]
      }
    }
    return me
  }
}
