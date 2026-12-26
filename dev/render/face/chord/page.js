import * as model from '../model.js'
import { keyOf } from '../kit.js'
import { keys } from '../pictures/far-ink.js'
import { example, words } from './examples.js'
import { player } from './listen.js'
import { arrange, change, join, voice } from './edit.js'
import { paper, role } from './paper.js'

export const entry={
  id:'chord',name:'Inside a chord',subject:'Harmony',terms:words,studies:words.slice(1),
  ask:'What can you change about a chord before it stops being that chord?',
  words:'Root and bass, break apart a chord, add a note, inversions, stacks, open and closed grips, arpeggios'
}
export const thumbnail='<svg class="thumb" viewBox="0 0 168 60" aria-hidden="true"><g stroke="currentColor" fill="none"><path d="M44 11H124M44 49H124M44 36L124 23"/></g><g fill="currentColor"><circle cx="44" cy="11" r="4"/><circle cx="124" cy="11" r="4"/><circle cx="44" cy="36" r="4"/></g><path fill="#bc662c" d="M44 43l6 6-6 6-6-6zm80 0l6 6-6 6-6-6z"/><path fill="#388665" d="M121 18h6l3 5-3 5h-6l-3-5z"/></svg>'
const next=['chord-quality','minor-chord','dominant-seventh','sus-chord','diminished-chord','augmented-chord']

export function chord(P,K) {
  const {el}=P
  return function open(o={}) {
    const term=words.find(w=>w===(o.term??o.to))??words[0]
    let it,tonic,lesson,pair,focus,caption,edited,source,song,alert='',drive=false
    let seen=true, selected=false
    function report(text) { alert=text; P.redraw() }
    const ear=player(P,()=>report('The recording didn’t load. Try Hear it again.'))
    const play=()=>ear.busy?ear.stop():ear.play(pair,drive)
    const layout=g=>paper(g,P,K,{pair,seen,focus,selected,caption,home:P.homePc(),term,edited})
    const now=()=>pair[1]
    function prepare() {
      lesson=example(term,tonic)
      pair=arrange(it,tonic,lesson)
      caption=lesson.change
      focus=lesson.focus
      alert=''
      edited=drive=selected=false
      song=null
    }
    function reset(reveal) {
      ear.stop()
      seen=reveal
      prepare()
      P.redraw()
    }
    function alter(action,i=focus,value) {
      const c=now(), edit=change(c,i,action,value)
      if (!edit) return report(action==='add'?'Drop a voice before adding another.':'That move is out of range.')
      ear.stop()
      edited=seen=true
      focus=edit.focus
      caption=edit.caption
      const b=voice(it,tonic,{...c,notes:edit.notes,style:'any',caption:'Your voicing',
        root:c.read.root??c.root},1)
      pair=[{...c,slot:0,caption:'Before'},b]
      alert=''
      P.redraw()
      ear.play([b],drive)
    }
    function pick(id) {
      const c=pair[id>=20?id-20:Math.floor(id/10)]
      if (id>=20) return ear.play([c],drive)
      const only=id%10
      if (seen && c===now()) { focus=only; selected=true; alert=''; P.redraw() }
      ear.play([{...c,only}],drive)
    }
    function attack() {
      const c=now()
      ear.stop()
      pair=[{...c,slot:0,caption:c.roll?'One by one':'Together'},
        {...c,roll:!c.roll,caption:c.roll?'Together':'One by one'}]
      edited=true
      caption='Change the attack'
      alert=''
      P.redraw()
      ear.play(pair,drive)
    }
    function gain(on) {
      ear.stop()
      const [a]=arrange(it,tonic,lesson)
      const b=voice(it,tonic,{...a,style:'any',notes:[a.notes[0],a.notes[0]+4,a.notes[1]],caption:'With the third'},1)
      pair=[{...a,caption:'Power chord'},b]
      edited=true
      focus=1
      drive=on
      caption='Add the third'
      alert=''
      P.redraw()
      ear.play(pair,drive)
    }
    function own(i) {
      ear.stop()
      const home=P.songAt()?.song.key.tonic
      if (home && home!==tonic) P.change({tonic:home})
      const chord=source[i]
      const a=voice(it,tonic,{notes:chord.notes.map(p=>p.n).sort((a,b)=>a-b),style:'any',
        root:P.chord(chord.symbol)?.pc,caption:'From your song',roll:false},0)
      pair=[a,{...a,slot:1,caption:'One by one',roll:true}]
      seen=edited=true
      drive=false
      song=i
      caption='Keep the grip'
      focus=0
      alert=''
      P.redraw()
      ear.play(pair)
    }
    function take() {
      const custom=(seen?now():pair[0]).notes.map(m=>(m-P.homePc()+12)%12)
      P.take({tonic,scale:'major',custom,labels:'notes',octaves:false})
    }
    function editor() {
      const c=now(),n=c.notes.length,selected=c.read.labels[focus]
      const key=(label,action,i=focus)=>K.key(label,()=>alter(action,i),{'data-k':'iedit'+action})
      return [
        term==='power-chord' && song==null ?
          K.swap('Fifth or triad',[[false,'Clean'],[true,'High gain']],edited?drive:null,gain) : null,
        term==='shell-voicing' && !edited ?
          K.key('Leave the root to the bass',()=>alter('drop',0)) : null,
        n<8?K.swap('Add',[[3,'♭3'],[4,'3'],[7,'5'],[9,'6'],[10,'♭7'],[11,'7'],[14,'9']],null,step=>{
          const root=c.read.root??c.root
          const bass=c.notes[0]
          let pitch=bass+(12+root-bass%12)%12+step
          if (step<12 && pitch-bass>12) pitch-=12
          alter('add',focus,pitch)
        }):null,
        el('div.keys',{},n>1?key('Drop '+selected,'drop'):null,key('−1 fret','down'),key('+1 fret','up')),
        el('div.keys',{},n>1?key('Turn over','turn',0):null,n>2?key('Spread','spread',1):null,
          n>=4?key('Drop 2','lower',n-2):null),
        el('div.more_',{},K.key(c.roll?'Strike together':'Pick in turn',attack),K.key('Reset example',()=>reset(true))),
        el('p.note',{},'One chord to the next'),K.words(next)
      ]
    }
    function explanation() {
      if (!edited) return lesson.answer
      const [a,b]=pair
      if (a.roll!==b.roll) return 'Keep the same notes. Hear how the attack can turn a chord into a line.'
      if (term==='power-chord' && caption==='Add the third')
        return 'Listen for the third rubbing against the fifth. Both chords pass through the same '+(drive?'high gain. Try Clean.':'clean sound. Try High gain.')
      if (b.read.why) return b.read.why
      if (b.read.name===a.read.name) return 'The chord is still '+b.read.name+'. Listen to the spacing between its voices.'
      return 'From '+a.read.name+' to '+b.read.name+'. Sing the low note, then listen for the note that moved.'
    }
    const me={
      id:entry.id,kind:'idea',name:entry.name,labels:null,total:1,spill:true,
      get busy(){return ear.busy},
      least:()=>P.instrument().frets,side:()=>0,tall:(k,u)=>76*k+6*u,
      begin:()=>({tab:'neck',show:'root',labels:'notes',box:null,from:null,to:null,
        octaves:false,tonic:o.term?'C':(o.tonic??'C'),scale:'major'}),
      fresh(){},
      scene(st) {
        const rig=model.instrument(st)
        if (it!==rig || tonic!==st.tonic) {
          it=rig
          tonic=st.tonic
          prepare()
          source=P.chords()
        }
        const base=model.scene(model.clean({...st,tab:'neck',box:null,show:'root',octaves:false}))
        const c=seen?now():pair[0], {from}=join(...pair)
        const notes=(c.hand??[]).map((p,i)=>{
          const name=c.read.labels[i], moved=j=>pair[0].notes[from[j]]!==c.notes[j]
          // If the only root moved, the paper traces its journey in green.
          // Leave the diamond on its string so the root is still findable.
          const onlyRoot=p.midi%12===c.read.root && c.notes.filter(n=>n%12===c.read.root).length===1
          const changed=seen&&!onlyRoot&&moved(i)&&(i===focus||!moved(focus))
          return {...p,name,label:name,role:role(c,i,P.homePc(),changed),solid:true,degree:'',dim:false}
        })
        return {...base,notes,title:entry.name,caption:'',ink:[],plays:[],ahead:[],key:[]}
      },
      loose:g=>layout(g).pieces,drawn:g=>layout(g).out,
      draw(g,svg){keys(svg,layout(g).hits,pick)},
      spot:()=>null,
      echo(into) {
        const c=seen?now():pair[0]
        c.hand?.forEach(({s,f},i)=>{
          const id=keyOf(s,f), j=keyOf(15,c.slot*10+i)
          into[id]=into[j]=Math.max(into[j],into[id])
        })
      },
      touch(s,f,asking) {
        if (s<0||s>=it.n||f<Math.max(it.capo,it.starts[s])||f>it.frets) return false
        if (!asking) {
          if (seen) alter('add',focus,it.midi[s]+f)
          else K.sing(s,f)
        }
        return true
      },
      play,stop:ear.stop,end:ear.stop,
      words() {
        if (!me.selection && o.comparison) me.restoreSelection=()=>{
          const saved=o.comparison
          pair=saved.sides.map((side,i)=>voice(it,tonic,side,i))
          edited=true
          focus=saved.focus
          selected=saved.selected
          caption=saved.caption
          drive=saved.drive
          P.redraw()
        }
        me.selection={seen}
        if (edited && song==null) me.selection.comparison={
          sides:pair.map(({notes,root,style,roll,caption})=>({notes:[...notes],root,style,roll:!!roll,caption})),
          focus,selected,caption,drive
        }
        const no=pair.map((c,i)=>c.hand?'':i?'right':'left').filter(Boolean)
        return [K.head('picture',entry.name),el('h1',{},lesson.title),
          el('p.read.ask',{},seen?explanation():lesson.question),
          el('div.keys',{},K.playKeyOf(ear.busy,'Hear both',play),
            null),
          el('div.more_',{},
            source.length?K.key('Open song',()=>own(song??0),{'data-k':'iover'}):null,
            K.key('On the neck',take,{'data-k':'itake'})),K.homes(me),
          song!=null?K.swap('Song',source.map((c,i)=>[i,c.name]),song,own):null,
          alert?el('p.told',{role:'alert'},alert):null,
          no.length?el('p.note',{},'No comfortable '+(seen?'grip':'shape')+' on this tuning for the '+K.and(no)+'. You can still hear every pitch.'):null,
          el('p.note',{},'Home is ',K.homeKey(me),'. ',seen?'Choose a note on the right. Press a fret to add its pitch.':'Press either heading to hear that chord. Press a single note to hear it alone.'),
          ...(seen?editor():[])]
      }
    }
    return me
  }
}
