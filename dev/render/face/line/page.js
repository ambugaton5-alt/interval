// One finger, one chart. The selected string and fret survive a change of key.
import * as model from '../model.js'
import {clamp, keyOf, makeKey, mod, nameOf, parse, pcOf, show} from '../kit.js'
import {plateWords} from '../atlas/plates.js'
import {place, score} from './music.js'
import {chord as written} from '../homes/theory.js'
import {choose, harmony, path, places} from './path.js'
import {chart} from './chart.js'
import {timeline, transport} from './play.js'
import {withNote} from './voicings.js'

export const entry = {
  id:'line', subject:'Melody and form', name:'One note',
  ask:'One finger stays while its number changes with each chord.',
  terms:['melody','chord-tone','voice-leading','target-note','approach-note','enclosure',...plateWords.target],
  words:'Hold guide tone common tone drone Aiming at a note A line follows the chords solo target notes follow the changes'
}
export const thumbnail = '<svg class="thumb" viewBox="0 0 168 60" aria-hidden="true"><path d="M24 33L63 15L105 33L144 15" fill="none" stroke="#388665" stroke-width="2"/><g fill="currentColor"><circle cx="24" cy="33" r="4"/><circle cx="105" cy="33" r="4"/><path d="M12 49h24m15 0h24m18 0h24m15 0h24" stroke="currentColor" stroke-width="2"/></g><g fill="#bc662c"><circle cx="63" cy="15" r="5"/><circle cx="144" cy="15" r="5"/></g></svg>'
const homes = ['C','Db','D','Eb','E','F','Fs','G','Ab','A','Bb','B']
const example = {title:'Four chords in G', key:{tonic:'G',scale:'major'},
  events:['Em','C','G','D'].map((name,bar)=>({section:0,bar,i:0,name,beats:4}))}

function transpose(symbol, key, offset) {
  if (!offset) return symbol
  return symbol.replace(/(^|\/)([A-G][♯♭b#]?)/gu, (_,slash,note)=>
    slash + nameOf(key, pcOf(parse(note)) + offset))
}

// Match each performance mark to its own written chord, including repeated parts.
// Before the band has loaded, use the written divisions of each bar.
function columns(song, marks) {
  const events = song.events
  let b = 0
  const written = events.map(e => {
    const a=b
    b += e.beats ?? song.beats ?? 4
    return {...e,a,z:b}
  })
  if (!marks.length) return written
  const byPlace = new Map(events.map(e=>[[e.section,e.bar,e.i].join(),e]))
  const cols = marks.map(m=>({...byPlace.get([m.section,m.bar,m.i].join()),...m}))
  return cols.every(e=>e.name && e.z>e.a) ? cols : written
}

export function line(P,K) {
  const {el} = P
  return function open(o={}) {
    const source = o.example ? null : P.oneSong?.() || P.songAt?.()
    const song = source?.song ?? example, tempo = source?.tempo ?? song.tempo ?? 92
    const original = song.key ?? example.key, home = makeKey(original.tonic,original.scale)
    let form = source?.form?.(), events = columns(song, timeline(form,tempo))
    let at = clamp(source?.pos || 0,0,events.length-1), start=at
    let rig, seed, key=home, offset=0, pending=0, cols=[], win=source?.win ?? null, now=null
    let hand='hold', ink='all', voice=true, copies=false, variant=o.variant==='steps'?'steps':'line'
    let active=false, serial=0, player, error='', plot, first=0, drag, svg
    const charts=new Map()
    const count=()=> (P.geo?.()?.W ?? 1720) >= 2300 ? 8 : 4
    const end=()=>events.at(-1).z
    const index=b=>Math.max(0,events.findLastIndex(c=>c.a<=b+1e-6))
    if (win) at=start=index(win.a)
    const current=()=>cols[at]
    function write() {
      const l = events.map(e=>{
        const name=transpose(e.name,key,offset)
        const c=harmony(key,name) ?? harmony(key,transpose(e.symbol,key,offset))
        return {...e,name,c}
      })
      cols=path(rig,l,seed,hand==='move',start)
      for(const q of cols) q.note=q.c.tones.find(t=>t.pc===q.p.midi%12)?.name ?? nameOf(key,q.p.midi)
    }
    function sound() {
      if (voice) player?.guide(current().p)
    }
    function applyKey(n) {
      offset=n
      key=offset ? makeKey(homes[mod(home.tpc+n,12)],original.scale) : home
      write()
    }
    function frame(beat,n=offset) {
      if (!active) return
      const i=index(beat), changed=n!==offset, tick=Math.floor(beat)
      if (changed) applyKey(n)
      const hit=changed || at!==i || now==null || beat<now
      if (!hit && tick===now) return
      now=tick
      if (hit) { at=i; sound(); P.redraw() }
      else P.printLine?.()
    }
    function load() {
      player=transport(P,{form,tempo,frame})
      player.key(pending)
    }
    function stop(quiet=false) {
      serial++
      const playing=active
      active=false
      player?.stop()
      if (!player && playing) P.rhythm.stop()
      now=null
      if (offset!==pending) applyKey(pending)
      if (playing && !quiet) P.redraw()
    }
    async function play() {
      if (active) return stop()
      const turn=++serial
      active=true
      error=''
      P.open_()
      P.redraw()
      try {
        if (!form) {
          if (!P.ready()) {
            const band=await import('../bands.js')
            if (serial!==turn) return
            await band.open()
            if (serial!==turn) return
          }
          form=source?.form?.() ?? P.loopOf(events.map(e=>({symbol:e.name})),{tempo})
          // A stand-alone lesson may supply just the chord names, without a
          // band arrangement. Its short example uses the same finger path.
          if (!form) {
            const notes=cols.map(q=>({c:written(q.name),p:voice?q.p:null,bars:1}))
            const plan=score(notes,true)
            await P.rhythm.play('line', round=>({...plan,round,secPerBeat:1}),60,q=>{
              if (!q || serial!==turn) return
              const i=plan.times.findLastIndex(t=>t<=q.beat)
              if (i>=0 && i!==at) { at=i; P.redraw() }
            })
            return
          }
          events=columns(song,timeline(form,tempo))
          write()
          load()
        }
        if (await player.play(win ?? {a:0,z:end()}) || serial!==turn) return
      } catch (e) {
        if (serial!==turn) return
        console.warn('One note',e)
      }
      error='The band could not start. The chart is still here to play.'
      stop()
    }
    function select(i) {
      if (active) stop(true)
      at=clamp(i,0,cols.length-1)
      sound()
      P.redraw()
    }
    function setWindow(range) {
      const running=active
      if (running) stop(true)
      win=range
      if (win) at=index(win.a)
      if (running) play()
      else P.redraw()
    }
    function down(e) {
      if (e.button || !e.isPrimary) return
      e.preventDefault()
      svg.setPointerCapture(e.pointerId)
      drag={x:e.clientX,plot,first,id:e.pointerId}
    }
    function up(e) {
      if (!drag || drag.id!==e.pointerId) return
      const d=drag
      drag=null
      if (Math.abs(e.clientX-d.x)<5) return select(d.first+d.plot.indexAt(e.clientX))
      const a=d.plot.beatAt(d.x), z=d.plot.beatAt(e.clientX)
      setWindow({a:Math.floor(Math.min(a,z)),z:Math.min(end(),Math.floor(Math.max(a,z))+1)})
    }
    const cancel=()=>{drag=null}
    function unbind() {
      if (!svg) return
      svg.removeEventListener('pointerdown',down)
      svg.removeEventListener('pointerup',up)
      svg.removeEventListener('pointercancel',cancel)
      svg.style.cursor=''
      svg=null
      cancel()
    }
    function layout(g) {
      const size=count()
      first=Math.floor(at/size)*size
      plot=chart(g,{cols:cols.slice(first,first+size),at:at-first,tonic:key.tpc,ink,variant,win,now})
      return plot
    }
    function placeFinger(p) {
      seed=p
      start=at
      write()
      if (active) sound()
      P.redraw()
    }
    function grips(st) {
      if (!P.chordChart) return null
      const offered=[], seen=new Set()
      for (const q of cols.slice(first,first+count())) {
        if (!q.hit || seen.has(q.name)) continue
        seen.add(q.name)
        const id=[st.inst,st.tuning,st.capo,st.hand,st.night,key.tpc,q.name,q.p.s,q.p.f].join()
        if (!charts.has(id)) {
          const notes=withNote(st,q.name,q.p)
          if (charts.size>=32) charts.clear()
          charts.set(id,notes && P.chordChart(notes,q.name,{...st,tonic:homes[key.tpc],scale:original.scale}))
        }
        const card=charts.get(id)
        if (card) offered.push(el('div',{},el('b',{},q.name),card))
      }
      return offered.length ? el('div.one-grips',{style:'display:flex;flex-wrap:wrap;gap:1em;text-align:center;margin:1em 0'},offered) : null
    }
    function explain(q) {
      const near=q.c.tones.filter(t=>!t.guest).map(t=>({...t,d:mod(t.pc-q.p.midi+6,12)-6}))
        .sort((a,b)=>Math.abs(a.d)-Math.abs(b.d))[0]
      const next=cols.slice(at+1).find(n=>n.name!==q.name) ?? cols.find(n=>n.name!==q.name) ?? q
      const lead=q.note+' is the '+q.number+' of '+q.name+'. '
      if (q.hit) return lead+'Over '+next.name+', '+next.note+' is the '+next.number+'.'
      if (q.c.tones.some(t=>t.guest && t.pc===q.p.midi%12)) return q.note+' is the written bass of '+q.name+'.'
      const d=Math.abs(near.d), direction=near.d<0?'down':'up'
      return q.note+' is outside '+q.name+'. '+(d===1?'It rubs. ':'')+
        'Move '+direction+' '+(d===1?'one fret':d+' frets')+' to '+near.name+', the '+(near.role==='R'?'1':near.role)+'.'
    }
    const me={
      kind:'idea',id:'line',name:entry.name,labels:null,total:1,spill:true,
      begin:()=>({tab:'neck',show:'root',box:null,from:null,to:null,labels:'notes',octaves:false,...original}),
      least:()=>rig.frets,side:()=>0,tall:(k,u)=>68*k+5*u,
      get busy(){return active}, get at(){return at}, get win(){return win}, line:()=>cols,
      beatAt:x=>plot.beatAt(x),
      scene(st) {
        const it=model.instrument(st)
        if (rig!==it) {
          rig=it
          seed=choose(it,seed ? seed.midi%12 : o.pc ?? home.tpc)
          write()
          if (!player && form) load()
        }
        const base=model.scene(model.clean({...st,tab:'neck',box:null,show:'root',octaves:false}))
        const q=current(), pc=q.p.midi%12
        const role=q.changed?'colour':pc===key.tpc?'home':pc===q.c.pc?'root':'tone'
        const notes=[{...q.p,name:q.note,label:q.note,degree:q.number,role,solid:true,dim:false}]
        if (copies) for(const p of places(it,pc)) if(p.s!==q.p.s || p.f!==q.p.f)
          notes.push({...p,name:q.note,label:q.note,degree:q.number,role:'tone',solid:false,dim:true})
        return {...base,notes,title:entry.name,caption:'',ink:[],plays:[],ahead:[],key:[]}
      },
      copies(p) {
        copies=!!p
        const chosen=p && place(rig,p.s,p.f)
        if (chosen) placeFinger(chosen)
        else P.redraw()
      },
      touch(s,f,asking) {
        const p=place(rig,s,f)
        if (!p) return false
        if (!asking) placeFinger(p)
        return true
      },
      drop(s,from,to){return me.touch(s,to)},
      loose:g=>layout(g).loose, drawn:g=>layout(g).drawn,
      spot:()=>plot?.spot ?? null,
      echo(into) {
        const p=current().p
        into[keyOf(15,at-first)]=into[keyOf(p.s,p.f)] || 0
      },
      draw(g,n) {
        layout(g)
        if (svg===n) return
        unbind()
        svg=n
        svg.replaceChildren()
        svg.style.cursor='crosshair'
        svg.addEventListener('pointerdown',down)
        svg.addEventListener('pointerup',up)
        svg.addEventListener('pointercancel',cancel)
      },
      play,stop,end(){unbind();stop(true);charts.clear()},
      words() {
        const q=current(), here=q.note+' over '+q.name, last=Math.min(cols.length,first+count())
        return [K.head('picture',entry.name),el('h1',{},here),el('p.read',{},explain(q)),
          el('div.keys',{},K.playKeyOf(active,'Play',play)),
          el('div.more_',{},K.key('Key',()=>{me.homes=!me.homes;P.redraw()},{'data-k':'ihome'})),
          me.homes && el('div.homes',{},homes.map((t,i)=>el('button',{'data-k':'iKey'+t,
            'aria-pressed':String(i===mod(home.tpc+pending,12)),on:()=>{
              me.homes=false
              pending=mod(i-home.tpc+6,12)-6
              player?.key(pending)
              if (!active) applyKey(pending)
              P.redraw()
            }},show(parse(t))))),
          el('p.note',{},'String '+(rig.n-q.p.s)+', fret '+q.p.f+' · '+tempo+' bpm'+
            (pending===offset?'':' · '+show(parse(homes[mod(home.tpc+pending,12)]))+' on the next pass')),
          K.swap('Hand',[['hold','Hold'],['move','Move']],hand,h=>{
            if(h===hand)return
            seed=current().p;start=at;hand=h;write();if(active)sound();P.redraw()
          }),
          K.swap('Print',[['all','Every note'],['faint','Faint'],['home','Only home']],ink,v=>{ink=v;P.redraw()}),
          K.swap('Guide',[['on','Play note'],['off','I’ll play']],voice?'on':'off',v=>{
            voice=v==='on'
            if(!voice)player?.quiet()
            else if(active)sound()
            P.redraw()
          }),
          K.swap('Chart',[['line','Line'],['steps','Steps']],variant,v=>{variant=v;P.redraw()}),
          el('p.note',{},'Press a fret. Hold it to see the other places. Drag across beats above the neck to loop them.'),
          el('div.more_',{},
            first>0 && K.key('Previous',()=>select(first-count())),
            el('span.q',{},(first+1)+'–'+last+' of '+cols.length),
            last<cols.length && K.key('Next',()=>select(last)),
            win && K.key('Clear loop',()=>setWindow(null))),
          error && el('p.note',{role:'alert'},error),
          grips(P.state?.()), K.words(entry.terms)]
      }
    }
    return me
  }
}
