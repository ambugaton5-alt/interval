import * as model from '../model.js'
import { keyOf, show, parse } from '../kit.js'
import { player } from '../chord/listen.js'
import { identify, spell } from '../chord/name.js'
import { grip } from '../chord/hand.js'
import { keys } from '../pictures/far-ink.js'
import { pc, measure, choices, invert } from './spell.js'
import { compare, lesson, words } from './examples.js'
import { locate, shapes } from './neck.js'
import { paper } from './paper.js'

export const entry={
  id:'distance',name:'Two ways to count',subject:'The neck',terms:words,studies:words.slice(1),
  ask:'How can two notes on the same frets have two different names?',
  words:'Measure the distance, letters, half steps, semitones, turn an interval over, shape across strings'
}
export const thumbnail='<svg class="thumb" viewBox="0 0 168 60" aria-hidden="true"><path d="M14 30h140m-121-6v12m16-12v12m16-12v12m16-12v12m16-12v12m16-12v12m16-12v12m16-12v12" stroke="currentColor" fill="none" stroke-width="1.4"/><path d="M10 24h12v12H10z" fill="#5579cc"/><path d="M109 23h8l4 7-4 7h-8l-4-7z" fill="#388665"/></svg>'
const same=(a,b)=>a?.s===b.s && a?.f===b.f
const firstRole=(n,home,root)=>n%12===root?'root':n%12===home?'home':'tone'
const related=['octave','perfect-fourth','tritone','b-string-shift']

export function distance(P,K) {
  const {el}=P
  return function open(o={}) {
    const word=words.find(t=>t===(o.term??o.to))??words[0]
    let it,tonic,study,main,q,lower,pair,comparison,prior=null,limit,together
    let seen=true, moving=false, layer, rows=[], shape=null, song=null, chords=[], root=null, note=''
    const ear=player(P,()=>{note='The sound didn’t load. Try Hear it again.'; P.redraw()})
    const shapeKey=r=>it.n-Math.min(...r.notes.map(n=>n.s))
    const role=()=>firstRole(lower,P.homePc(),root)
    const layout=g=>paper(g,P,K,{q,seen,limit,lower,prior,shape,role:role()})
    const score=()=>({notes:[lower,lower+q.steps],slot:0,hand:pair?.hand?pair.notes:null})
    function listen(only) {
      const s=score()
      if (only!=null || together) return ear.play([{...s,only}])
      const melody=s.notes.map((midi,i)=>({slot:i,notes:[midi],hand:pair?[pair.notes[i]]:null}))
      if (!seen && word==='melodic-interval') melody.push(s)
      ear.play(melody)
    }
    function play() { if (ear.busy) ear.stop(); else listen() }
    function leave() {
      shape=song=prior=root=null
      rows=[]
      note=''
    }
    function start() {
      leave()
      const first=show(parse(tonic))
      study=lesson(word,first)
      main=q=measure(first,study.number,study.steps)
      comparison=study.other && measure(first,study.other.number,study.other.steps)
      together=study.together
      limit=q.steps>12?18:12
      pair=locate(it,pc(first),q.steps)
      lower=pair?.notes[0].midi??48+pc(first)
      if (seen && word==='interval-inversion') turn()
    }
    function reset(reveal) {
      ear.stop()
      seen=reveal
      start()
      P.redraw()
    }
    // Keep the origin sounding at the same octave during a drag. If an
    // inversion needs an unavailable register, preserve it for the ear.
    function change(next,bass=lower,anchor=pair?.notes[0]) {
      q=next
      lower=bass
      limit=Math.max(limit,q.steps)
      const pinned=anchor && anchor.midi===bass && locate(it,pc(q.first),q.steps,anchor)
      const other=grip(it,[lower,lower+q.steps])
      pair=pinned?.hand?pinned:other?{notes:other,hand:true}:pinned||null
      note=''
    }
    function turn() {
      if (prior) {
        q=prior.q
        pair=prior.pair
        lower=prior.lower
        prior=null
      } else {
        const next=invert(q)
        if (!next) return
        prior={q,pair,lower}
        change(next,lower+q.steps,pair?.notes[1])
      }
      shape=null
      note=''
      rows=[]
    }
    function showPair(next) {
      leave()
      change(next)
      P.redraw()
      listen()
    }
    function respell(next) {
      if (next.number===q.number) return listen()
      prior=song=null
      note='Same two pitches. Writing '+next.last+' in place of '+q.last+
        ' changes the letter count from '+q.number+' to '+next.number+'.'
      q=next
      P.redraw()
      listen()
    }
    function slide(to) {
      if (to===q.steps) return
      const options=choices(q.first,to)
      // Keep a third a third across its minor and major forms. Prefer
      // ordinary names over multiple alterations as the finger goes on.
      const next=options.find(m=>m.number===q.number && ['major','minor','perfect'].includes(m.quality))??options[0]
      if (!next) return
      const before=q
      leave()
      change(next)
      note=(before.number===q.number?'The last letter stays '+q.last[0]+'. ':
        'Moving from '+before.last+' to '+q.last+' changes the letter count from '+before.number+' to '+q.number+'. ')+
        'The half-step count goes from '+before.steps+' to '+q.steps+'.'
      P.redraw()
      listen(1)
    }
    function pick(i) {
      if (!i) return listen(0)
      if (seen && i!==q.steps) return slide(i)
      listen(1)
    }

    function setShape(row) {
      shape=row
      pair={notes:row.notes,hand:true}
      lower=row.notes[0].midi
      const first=spell(lower,tonic)
      q=measure(first,q.number,q.steps)??choices(first,q.steps)[0]
      P.redraw()
      listen()
    }
    function across() {
      leave()
      rows=shapes(it,q.steps)
      if (rows.length<2 || q.steps>8) {
        note='Try a perfect fifth for a shape you can move between neighbouring strings.'
        q=measure('C',5,7)
        rows=shapes(it,7)
      }
      if (!rows.length) {
        start()
        note='No neighbouring pair can hold that shape on this tuning.'
        return P.redraw()
      }
      const before=rows.find(r=>it.n-r.notes[0].s===4)
      setShape(before??rows[0])
    }
    function shapeText() {
      const {gap,shift}=shape
      const diff=rows.find(r=>r.gap!==gap)
      const spaces=shift===0?'Stay on one fret.':(shift>0?'Go up ':'Go down ')+Math.abs(shift)+(Math.abs(shift)===1?' fret.':' frets.')
      const which=r=>r.notes.map(n=>it.n-n.s).join(' and ')
      const seam=rows.find(r=>which(r)==='3 and 2' && r.gap===4)
      if (seam && it.family==='guitar' && rows.every(r=>r===seam || r.gap===5)) return 'Strings 3 and 2 are four half steps apart. Most guitar pairs give you five. Move the upper note one fret higher across that pair to keep the distance. '+spaces
      return 'These strings give you '+gap+' half steps before you move. '+spaces+
        (diff?' Try strings '+which(diff)+' where the gap is '+diff.gap+'.':' The same spacing works on every pair shown.')
    }
    function own(i) {
      ear.stop()
      const home=P.songAt()?.song.key.tonic
      if (home && home!==tonic) P.change({tonic:home})
      const c=chords[i]
      if (!c) return
      const all=c.notes.map(({s,f,n})=>({s,f,midi:n})).sort((a,b)=>a.midi-b.midi)
      const j=all.findIndex(p=>p.midi>all[0].midi)
      leave()
      root=P.chord(c.symbol)?.pc
      const {labels}=identify(all.map(p=>p.midi),root,tonic)
      lower=all[0].midi
      const options=choices(labels[0],all[j].midi-lower)
      q=options.find(m=>m.last===labels[j])??options[0]
      pair={notes:[all[0],all[j]],hand:true}
      limit=Math.max(12,q.steps)
      song=i
      seen=together=true
      P.redraw()
      listen()
    }
    function take() {
      const custom=[lower,lower+q.steps].map(m=>(m-P.homePc()+12)%12)
      P.take({tonic,scale:'major',custom,labels:'notes',octaves:false})
    }
    function explanation() {
      if (shape) return shapeText()
      if (!prior && song!=null) return 'The two lowest different pitches of '+chords[song].name+' are '+q.first+' and '+q.last+'. Sing them in turn, then play them together.'
      if (prior) {
        if (word==='interval-inversion' && prior.q===main) return study.answer
        return (prior.q.number>8||prior.q.steps>12?'Take the extra octave out first. ':'')+
          'Lift the low '+prior.q.first+' an octave. The '+prior.q.name+' turns into '+(/^[aeiou]/.test(q.name)?'an ':'a ')+q.name+'.'
      }
      if (q===main && word==='interval-inversion')
        return `Play ${q.first} up to ${q.last}, a minor sixth. Move the low ${q.first} up an octave and listen for the smaller leap. The inversion is a major third.`
      if (q===main) return study.answer
      if (q===comparison) return compare(word,q.first,q.last)
      if (note) return note
      if (!q.steps) return q.first+' and '+q.last+' share a pitch. You haven’t moved a fret.'
      if (q.number===1) return 'Keep the letter '+q.first[0]+' and move a single fret. That gives you an augmented unison.'
      return 'Count '+q.first+' as letter one. '+q.last+' is letter '+q.number+'. '+(q.steps===1?'One half step gives':q.steps+' half steps give')+' the size.'
    }
    function controls() {
      const names=choices(q.first,q.steps)
      const other=q===main?comparison:null
      return [
        song!=null?K.swap('Song',chords.map((c,i)=>[i,c.name]),song,own):null,
        shape?K.swap('Strings',rows.map(r=>{
          const [a,b]=r.notes.map(n=>it.n-n.s)
          return [shapeKey(r),a+'–'+b]
        }),shapeKey(shape),s=>setShape(rows.find(r=>shapeKey(r)===s))):null,
        K.swap('Sound',[[false,'In turn'],[true,'Together']],together,on=>{together=on; P.redraw(); listen()}),
        !shape && names.length>1?K.swap('Spell',names.map(m=>[m.number,m.last]),q.number,
          number=>respell(names.find(m=>m.number===number))):null,
        el('div.keys',{},K.key(prior?'Turn back':'Turn over',()=>{turn(); P.redraw(); listen()},{'data-k':'iturn'}),
          !shape?K.key('Move a shape',across,{'data-k':'ishape'}):null),
        el('div.more_',{},
          other && !shape && song==null && other.steps!==q.steps?K.key(word==='compound-interval'?'Bring it down an octave':'Try '+other.last,()=>showPair(other)):null,
          !shape?K.key(limit>12?'One octave':'Two octaves',()=>{
            if (limit>12 && q.steps>12) slide(q.steps-12)
            limit=limit>12?12:24
            P.redraw()
          },{'data-k':'irange'}):null,
          K.key('Reset example',()=>reset(true))),
        el('div.more_',{},el('button.link',{'data-k':'iear',on:()=>window.stage.goTo('#/practice/hear-interval',{title:entry.name})},'Hear other distances')),
        K.words(related)]
    }
    const me={
      id:entry.id,kind:'idea',name:entry.name,labels:null,total:1,spill:true,
      least:()=>P.instrument().frets,side:()=>0,tall:(k,u)=>62*k+6*u,
      get busy(){return ear.busy},
      begin:()=>({tab:'neck',show:'root',labels:'notes',box:null,from:null,to:null,octaves:false,
        tonic:o.term?'C':(o.tonic??'C'),scale:'major'}),
      fresh(){},
      scene(st) {
        const rig=model.instrument(st)
        if (it!==rig || tonic!==st.tonic) {
          it=rig
          tonic=st.tonic
          start()
          chords=P.chords().filter(c=>{
            const m=Math.min(...c.notes.map(p=>p.n))
            return c.notes.some(p=>p.n>m && p.n<=m+24)
          })
        }
        const base=model.scene(model.clean({...st,tab:'neck',box:null,show:'root',octaves:false}))
        const notes=[],ink=[]
        function add(row,active) {
          row.notes.forEach((p,i)=>{
            if (notes.some(n=>same(n,p))) return
            const name=active?(i?q.last:q.first):spell(p.midi,tonic)
            const label=active && i && !seen?'?':name
            // The moving piece is always a hexagon on paper. A landing on
            // home or the song chord's root keeps its sign on the string.
            const landing=firstRole(p.midi,P.homePc(),root)
            const upper=!seen?'tone':landing==='tone'?'colour':landing
            notes.push({...p,name,label,degree:'',solid:active,dim:!active,
              role:active?(i?upper:role()):'tone'})
          })
          if (shape) ink.push({t:'line',pts:row.notes.map(p=>[p.s,p.f]),tone:active?'colour':'grid'})
        }
        if (pair) add(pair,true)
        if (shape) rows.filter(r=>r!==shape).forEach(r=>add(r,false))
        return {...base,notes,title:entry.name,caption:'',ink,plays:[],ahead:[],key:[]}
      },
      loose:g=>layout(g).pieces,drawn:g=>layout(g).out,
      draw(g,svg) {
        layer=svg
        const {hits,nearest}=layout(g)
        keys(svg,hits,pick)
        svg.onpointerdown=e=>{
          if (e.button!==0 || !seen || !e.target.hasAttribute('data-index')) return
          moving=true
          svg.setPointerCapture(e.pointerId)
          const i=nearest(e.clientX)
          if (i===q.steps) listen(1)
          else pick(i)
        }
        svg.onpointermove=e=>{if (moving && e.buttons) slide(nearest(e.clientX))}
        svg.onlostpointercapture=svg.onpointercancel=svg.onpointerup=()=>{moving=false}
      },
      spot:()=>null,
      touch(s,f,asking) {
        if (s<0 || s>=it.n || f<Math.max(it.capo,it.starts[s]) || f>it.frets) return false
        if (asking) return true
        const row=rows.find(r=>r.notes.some(p=>same(p,{s,f})))
        const to=it.midi[s]+f-lower
        if (row) setShape(row)
        else if (seen && to>=0 && to<=limit) pick(to)
        else K.sing(s,f)
        return true
      },
      echo(into) {
        const last=keyOf(15,1)
        into[last]=Math.max(into[last],into[keyOf(15,10)])
        pair?.notes.forEach(({s,f},i)=>{
          const id=keyOf(s,f), j=keyOf(15,i)
          into[id]=into[j]=Math.max(into[j],into[id])
        })
      },
      play,stop:ear.stop,
      end(){
        moving=false
        if (layer) layer.onpointerdown=layer.onpointermove=layer.onlostpointercapture=layer.onpointercancel=layer.onpointerup=null
        ear.stop()
      },
      words() {
        me.selection={seen}
        return [K.head('picture',entry.name),el('h1',{},study.title),
          el('p.read.ask',{},seen?explanation():study.question),
          el('div.keys',{},K.playKeyOf(ear.busy,'Hear both notes',play),
            null),
          el('div.more_',{},chords.length?K.key('Open song',()=>own(0),{'data-k':'iover'}):null,
            K.key('On the neck',take,{'data-k':'itake'})),K.homes(me),
          el('p.note',{},'Home is ',K.homeKey(me),'. ',seen?'Drag the end note or press a mark on the ruler.':'Listen for the second note. Sing it back.'),
          !pair?el('p.note',{},'No two strings here reach both pitches in this register. You can still hear them.'):
            !pair.hand?el('p.note',{},'These frets are too far apart to hold. Move your hand between notes.'):null,
          note && (!seen || note!==explanation())?el('p.told',{role:'status'},note):null,
          ...(seen?controls():[])]
      }
    }
    return me
  }
}
