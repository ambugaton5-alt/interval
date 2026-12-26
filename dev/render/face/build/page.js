import * as model from '../model.js'
import { low, makeKey, show, keyWords, playable } from '../kit.js'
import { keys as pressAreas } from '../pictures/far-ink.js'
import { routes } from './fold.js'
import { print } from './ink.js'

export const entry = {
  id:'build', subject:'Scales and keys', terms:['scale','major-scale','scale-formula','semitone','whole-tone','scale-shape'],
  name:'Build it before boxing it', ask:'Where do the notes of G major come from?',
  words:'Build the distances on one string. Whole steps, half steps and a scale across strings', o:{tonic:'G'}
}
export const thumbnail='<svg class="thumb" viewBox="0 0 168 60" aria-hidden="true"><path d="M12 23H156M12 18v10m24-10v10m24-10v10m12-10v10m24-10v10m24-10v10m24-10v10m12-10v10M12 42h60m24 0h24m24 0h12M12 17q12-15 24 0q12-15 24 0q6-12 12 0q12-15 24 0q12-15 24 0q12-15 24 0q6-12 12 0" fill="none" stroke="currentColor" stroke-width="1.5"/><g fill="#4664bd"><circle cx="12" cy="23" r="5"/><circle cx="156" cy="23" r="5"/></g></svg>'

export function build(P,K) {
  const {el}=P
  return function open(o) {
    let it, key, names, choices, route, last=0, focus=0, folded=false
    let practice=false, help=true, told=''
    const number=p=>it.n-p.s
    const here=p=>'string '+number(p)+', '+(p.f?'fret '+p.f:'open')
    const shown=()=>folded?route.box:route.straight.slice(0,last+1)
    const distance=i=>route.straight[i].f-route.straight[i-1].f
    const halfSteps=()=>names.flatMap((n,i)=>i&&distance(i)===1?[names[i-1]+' to '+n]:[])
    function restart() { last=focus=0; folded=false; told='' }
    function tune(s) {
      const next=model.instrument(s), k=makeKey(s.tonic,s.scale==='minor'?'minor':'major')
      if(next===it && keyWords(k)===keyWords(key)) return
      it=next; key=k
      names=[...key.degrees,key.degrees[0]].map(d=>show(d.sp))
      choices=routes(it,key)
      route=choices[0]
      restart()
    }
    function reset(asPractice) {
      K.hush()
      help=!asPractice || !practice || (last<7 && help)
      practice=asPractice; restart(); P.redraw()
    }
    function move(i) {
      K.hush()
      focus=i; last=Math.max(i,last); told=''
      P.redraw()
      const p=shown()[i]
      K.sing(p.s,p.f)
    }
    function fold(on) {
      K.hush(); folded=on; told=''
      focus=route.box.findIndex((p,i)=>p.s!==route.straight[i].s)
      P.redraw()
    }
    function play() {
      if(!route || K.playing()) return K.hush()
      sound(shown().map((p,i)=>({p,i})))
    }
    function sound(sequence) {
      K.hush()
      const ns=sequence.map(x=>x.p)
      const notes=ns.map((p,i)=>({...p,t:i*.6,d:i===ns.length-1?1.2:.57}))
      K.perform(notes,notes.map(({t},i)=>({t,do(){focus=sequence[i].i;P.redraw()}})))
    }
    function hearSteps() {
      const ns=shown()
      sound(ns.flatMap((p,i)=>i && distance(i)===1?[{p:ns[i-1],i:i-1},{p,i}]:[]))
    }
    function touch(s,f,asking) {
      if(!route || !playable(it,s,f)) return false
      if(asking) return true
      K.hush()
      const i=shown().findIndex(p=>p.s===s && p.f===f)
      if(i>=0) { focus=i; told='' }
      else if(last===7) told='Try one of the eight notes. Its place lights up on the line above.'
      else {
        const from=route.straight[last], to=route.straight[last+1]
        if(s!==to.s) told='Stay on string '+number(to)+' for now. The spaces between the notes are easier to see there.'
        else if(f===to.f) { focus=++last; told='' }
        else if(f<from.f) told='Start from '+names[last]+' and go towards the body.'
        else {
          const diff=f-to.f
          told='That’s '+Math.abs(diff)+(Math.abs(diff)===1?' fret':' frets')+(diff>0?' too far.':' short.')+' Try again from '+names[last]+'.'
        }
      }
      P.redraw(); return true
    }
    function explain() {
      if(folded) {
        const a=route.straight[focus], b=route.box[focus]
        const stops=route.box.filter(p=>p.f>low(it,p.s)).map(p=>p.f)
        const lo=Math.min(...stops), hi=Math.max(...stops)
        const pitch=names[focus]+(a.s===b.s?' stays on '+here(a):' moves from '+here(a)+' to '+here(b))
        return pitch+'. The pitch stays the same. The fretted notes now fit between frets '+lo+' and '+hi+'. That little patch of the neck is the box.'+(hi-lo>=4?' Shift your hand as you go.':'')
      }
      if(last===7) return 'Listen for the two smallest steps, '+halfSteps().join(' and ')+'. What if you could play these very pitches without going all the way up the string?'
      const p=route.straight[last], step=distance(last+1)
      const where=last?names[last]+' on '+here(p)+'. ':p.f?'Start on '+names[0]+', string '+number(p)+', fret '+p.f+'. ':
        'Play string '+number(p)+' open. That’s '+names[0]+', your home note. '
      if(practice && !help) return where+'Find the next note of '+keyWords(key)+' on this string. Try singing it first.'
      return where+(step===1?'A half step next. Move just one fret.':'A whole step next. Move two frets towards the body.')+(last===6?' Listen for home.':'')
    }
    const layout=g=>print(g,P,{route,names,last,focus,folded,hints:!practice||help,title:keyWords(key),number})
    const me={
      kind:'idea',id:entry.id,name:entry.name,total:1,
      begin:()=>({tab:'neck',show:'root',tonic:o.tonic||'G',scale:o.scale==='minor'?'minor':'major',
        labels:'notes',from:null,to:null,box:null,over:null,symbol:null}),
      least:()=>it.frets, tall:(k,u)=>64*k+6*u, side:()=>0,
      scene(s) {
        tune(s)
        const base=model.scene(model.clean({...s,tab:'neck',show:'root',box:null,octaves:false}))
        const notes=route?shown().map((p,i)=>({...p,label:names[i],name:names[i],solid:i===focus,
          degree:String(i+1),dim:false,role:i===0||i===7?'home':i===focus?'colour':'tone'})):[]
        return {...base,title:entry.name,caption:'',notes,ink:[],plays:[],ahead:[],key:[]}
      },
      loose:()=>[], spot:()=>null,
      drawn:g=>layout(g).ink,
      draw(g,svg) { pressAreas(svg,layout(g).hits,move) },
      touch,play,
      words() {
        if (!me.selection && route && o.string) me.restoreSelection=()=>{
          const saved=choices.find(r=>number(r.straight[0])===o.string)
          if (!saved || saved===route) return
          route=saved
          restart()
          P.redraw()
        }
        me.selection={string:route && number(route.straight[0])}
        const done=last===7, keys=(...a)=>el('div.keys',{},...a)
        const title=el('h1',{},folded?'Where did the box come from?':done?'Where are the half steps?':
          ['How do you build ',K.homeKey(me),' '+(key.scale.id==='minor'?'minor':'major')+'?'])
        const head=[K.head('picture',entry.name),title,K.homes(me)]
        if(!route) return [...head,el('p.read',{},'With the capo at fret '+it.capo+', there isn’t room to go from home to home on one string. Take the capo off for this picture. Close it to put the capo back.'),
          keys(K.key('Without capo',()=>P.change({capo:0})))]
        const first=route.straight[0]
        const strings=choices.map(r=>[r.straight[0].s,String(number(r.straight[0]))]).sort((a,b)=>b[0]-a[0])
        return [...head,el('p.read.ask',{},explain()),
          el('p.told',{role:'status'},told||(!done&&practice?'Press the next note on the neck.':'')),
          keys(K.playKey(done?'Hear the scale':last?'Hear so far':'Hear home',play),
            done?K.key(folded?'One string':'Across strings',()=>fold(!folded)):
              K.key(practice?'Show next':'Next note',()=>move(last+1))),
          keys(
            done&&!folded?K.key('Half steps',hearSteps):practice?K.key('Demonstration',()=>reset(false)):last?K.key('Start again',()=>reset(false)):null),
          !done&&practice?K.swap('Steps',[[true,'Show'],[false,'Hide']],help,on=>{help=on;P.redraw()}):null,
          !done?K.swap('Scale',[['major','Major'],['minor','Minor']],key.scale.id,scale=>{K.hush();P.change({scale})}):null,
          choices.length>1?K.swap('String',strings,first.s,
            s=>{K.hush();route=choices.find(r=>r.straight[0].s===s);restart();P.redraw()}):null,
          el('p.note',{},folded?'Read down from each note to find its fret on the new string. Press a name to hear it.':
            done?'Press Half steps to hear both pairs. Sing them, then find them on the neck.':
            'Each mark is one fret. The neck below shows how far your hand moves.'+(it.capo?' Count frets from the nut.':''))]
      }
    }
    return me
  }
}
