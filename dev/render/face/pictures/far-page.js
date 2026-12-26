// A plate plays in its own register on the studio guitar. The instrument in
// front of you stays yours, with its own tuning, capo and string order.
import * as model from '../model.js'
import { parse, pcOf, keyOf } from '../kit.js'
import { keys as tonics } from './plate.js'
import { far, entries, places, answerId, choices, score } from './far.js'
import { paper, keys, thumb } from './far-ink.js'
import { fingering, lesson } from './opening.js'
export { entries }
export const thumbnails = Object.fromEntries(entries.map(({id})=>[id,thumb(id,far[id]())]))

export function pages(P,K) {
  const {el} = P
  return Object.fromEntries(entries.map(entry=>[entry.id,o=>open(entry,o)]))
  function open(entry,o) {
    const {id,name,terms} = entry
    const book = new Map()
    let trial = null, seen = o.seen !== false, focus = o.picked ?? null, part = o.part ?? 'both', error = '', run = null, heard = false
    const picture = () => {
      const tonic = tonics[pcOf(parse(P.state().tonic))]
      if (!book.has(tonic)) book.set(tonic,far[id](tonic))
      return book.get(tonic)
    }
    // A press chooses a note to keep. The example borrows the neck until
    // the clock stops, including when it stops before the last attack.
    const selected = () => {
      const p = picture()
      if (run?.note) return run.note
      const low = part==='low' ? p.pieces.find(q=>q.role===(id==='metric'?'home':'change')) : null
      return p.pieces[focus] ?? low ?? p.pieces[answerId(id,p)]
    }
    const layout = g => paper(g,P,K,id,picture(),selected().id,seen)
    const address = () => places(P.instrument(),selected())
    function stop() {
      if (!run) return
      run=null
      P.rhythm.stop()
      P.redraw()
    }
    // The score orders simultaneous attacks from low to high. Usually the
    // top note carries the line. These examples ask for another part.
    function line(p,notes) {
      if (part!=='both') return notes
      if (id==='mediants') return notes.filter(q=>p.pieces[q.id].role==='aim')
      if (id==='upper') {
        // Third of the triad, root of the shell, then the same third over it.
        return notes.filter(q=>q.id===1 || q.id===3 || q.id===7)
      }
      if (id==='metric') {
        const high = notes.find(q=>p.pieces[q.id].role==='change')
        return notes.filter(q=>q.t<high.t || p.pieces[q.id].role==='change')
      }
      return notes
    }
    function start(only) {
      K.hush()
      P.open_()
      const p = picture()
      const one = only == null ? null : p.play.find(q=>q.id===only)
      const list = one ? score({...p,play:[{...one,t:0,d:1.2}]}) : score(p,part)
      const {length,events} = list
      const plan = pass => ({ events:pass?[]:events, hits:[], marks:[{t:0,si:0,bi:0}], length,
        secPerBeat:1, beatsPerBar:4, barSec:4, countIn:0, pass, round:pass })
      const follow=seen && !one ? line(p,list.notes) : []
      const mine=run={list,at:-1,note:null}
      error=''
      const frame = q => {
        if (run!==mine) return
        if (!q || q.plan.pass || q.beat>=length-.25) { heard=true; stop(); return }
        mine.at=q.beat
        const note=follow.findLast(n=>n.t<=mine.at)
        if (note && mine.note?.id!==note.id) {
          mine.note=p.pieces[note.id]
          P.redraw()
        }
        P.board().wake()
      }
      P.rhythm.play(mine,plan,60,frame,P.loopOf([{symbol:'C',beats:4}],{style:'ballad'}))
        .catch(()=>false).then(ok=>{
          if (!ok && run===mine) { error='The guitar didn’t load. The notes are still here to play.';stop() }
        })
      P.redraw()
    }
    function pick(i) {
      if (!seen) {
        const option=i==null ? null : choices(id,picture())[i]
        trial=option?.text ?? ''
        if (option) K.settleOn(id,option.right)
        seen=true
        focus=null
        P.redraw()
        start()
      } else {
        focus=i
        start(i)
      }
    }
    function locate() {
      const route = focus==null && fingering(id,picture(),P.instrument(),part)
      if (route) return route
      const q=selected(), p=address()[0]
      if (!p) return 'This note is outside the part of the neck in view.'
      const d=(p.midi-q.midi)/12
      return 'The neck marks '+q.name+(d ? ', '+Math.abs(d)+' octave'+(Math.abs(d)===1?'':'s')+(d>0?' above':' below')+' the recording.' : ' at the pitch you hear.')
    }
    const me = {
      id, name, kind:'idea', labels:null, total:1, spill:true,
      get busy(){return !!run},
      least:()=>P.instrument().frets, side:()=>0, tall:(k,u)=>Math.max(77*k,19*u),
      begin:()=>({tab:'neck',tonic:o.tonic||'C',scale:'major',labels:'notes',from:null,to:null,box:null,show:'root'}),
      fresh(){stop();heard=false;trial=null;focus=null;part='both';error=''},
      scene(s) {
        const base=model.scene(model.clean({...s,tab:'neck',box:null,show:'root',octaves:false}))
        const notes=seen?address().map(q=>({...q,role:'tone',solid:false,label:selected().name,name:selected().name,degree:'',dim:false})):[]
        return {...base,notes,title:name,caption:'',ink:[],ahead:[],plays:[],key:[]}
      },
      loose:g=>layout(g).pieces, drawn:g=>layout(g).out,
      draw(g,svg){keys(svg,layout(g).hits,pick)},
      spot(g) {
        if (!seen) return null
        const list=address()
        if (!list.length) return null
        const xs=list.map(q=>g.mm(q.f)), ys=list.map(q=>g.row(q.s))
        return [Math.min(...xs)-15,Math.min(...ys)-14,Math.max(...xs)+15,Math.max(...ys)+14]
      },
      echo(into) {
        if (!seen) return
        if (run) for (const q of run.list.notes) {
          if (run.at<q.t || run.at>=q.t+q.d) continue
          into[keyOf(15,q.id)]=.94
          if (q.id===selected().id) for (const n of address()) into[keyOf(n.s,n.f)]=.94
        }
        for (const p of address()) {
          const v=into[keyOf(p.s,p.f)]
          if (v) into[keyOf(15,selected().id)]=v
        }
      },
      touch(s,f,asking) {
        if (asking || !seen) return true
        const current=selected(), midi=P.instrument().midi[s]+f
        const q=address().some(n=>n.s===s && n.f===f) ? current : picture().pieces.find(q=>q.midi===midi)
        if (q) { stop();focus=q.id;P.redraw() }
        return true
      },
      stop,end:stop,play(){if(run)stop();else start()},
      words() {
        me.selection = {seen, picked:focus, part}
        const p=picture(), two=id==='counterpoint'||id==='metric'
        return [K.head('picture',entry.subject),el('h1',{},name),
          el('p.inkey',{},'In ',K.homeKey(me)),K.homes(me),
          seen ? lesson(el,id,p,trial!==null,part) :
            el('p.read',{},'Listen to the guitar, then press your choice on the paper.'),
          el('div.keys',{},K.playKeyOf(!!run,seen?'Hear it':heard?'Hear it again':'Hear it',me.play),
            seen ? K.key('Ask again',()=>{seen=false;me.fresh();P.redraw()}) : K.key('Show me',()=>pick(null))),
          seen && two ? K.swap('Play',[['both','Both'],['high','High alone'],['low','Low alone']],part,i=>{part=i;start()}) : null,
          error && el('p.told',{role:'alert'},error),
          seen ? [trial && el('p.note',{},'Your choice · '+trial),el('p.note',{},'Press a note to hear it. '+locate()),K.words(terms)] : null]
      }
    }
    return me
  }
}
