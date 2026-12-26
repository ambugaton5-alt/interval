// The page, with a clock we can move to the attack of each note.
// Read the intended line from the score independently of the page.
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
import { far, answerId, choices } from './far.js'
import { keys } from './plate.js'

const { kit, model, 'pictures/far-page': { pages } } = await engines.load('model','pictures/far-page')
const noop = () => {}
const g = {k:3.2,pic:{x:0,y:0,w:1240,h:500},back:x=>x/3.2,up:y=>y/3.2}
globalThis.document = {createElementNS:()=>({style:{},setAttribute(k,v){this[k]=v}})}
const targets = page => {
  const buttons = []
  page.draw(g,{contains:()=>false,replaceChildren:noop,append:r=>buttons.push(r)})
  return buttons
}
const lines = {
  modulation:[2,5,8,11,15,19,23,27], mediants:[1],
  fourths:[0,1,2,3,7], upper:[1,3,7],
  counterpoint:[0,1,2,3,4], metric:[0,1,2,6,7,8,9,10,11,12,13]
}
let pagesTried=0, attacks=0, planted=0
function check(id,key,inst,capo) {
  const p=far[id](key), tonic=key.replace('♯','s').replace('♭','b')
  const actions=new Map(), answers=[]
  const clock = {
    stop(){this.on=null},
    async play(owner,make,bpm,frame) {
      this.on=owner
      this.plan=make(0)
      this.tick=t=>frame({beat:t,plan:this.plan})
    }
  }
  let state=model.clean({inst,capo,tonic})
  const P={state:()=>state,instrument:()=>model.instrument(state),board:()=>({wake:noop}),
    rhythm:clock,open_:noop,loopOf:noop,wide:t=>t.length*56,redraw:noop,el:(_tag,_attrs,...text)=>text}
  const K={piece:(f,p,role,label,more)=>({s:15,f,p,role,label,...more}),
    hush:()=>page.stop(),settleOn:(...args)=>answers.push(args),head:noop,homeKey:noop,homes:noop,
    playKeyOf:noop,key:(name,act)=>actions.set(name,act),words:noop,
    swap:(_name,list,_part,act)=>list.forEach(([id])=>actions.set(id,()=>act(id)))}
  const page=pages(P,K)[id]({tonic})
  state=model.clean({...state,...page.begin()})
  const press=name=>{ actions.clear(); page.words(); actions.get(name)() }
  const focus=()=>page.loose(g).filter(q=>q.solid).map(q=>q.f)
  const neck=()=>page.scene(state).notes
  const echo=()=>{const light={};page.echo(light);return light}
  const rest=answerId(id,p)
  assert.deepEqual(focus(),[rest])
  const finger=rest===0?1:0
  targets(page)[finger].onclick()
  clock.tick(.05)
  assert.deepEqual(focus(),[finger])
  assert.equal(clock.plan.events.length,2)
  const stale=clock.tick
  page.stop()
  for(const part of ['counterpoint','metric'].includes(id)?['both','high','low']:['both']) {
    if(part==='both') page.play()
    else press(part)
    const notes=p.play.filter(q=>part==='both'||(part==='low')===(id==='counterpoint'?q.id>=5:q.id<6))
    const line=part==='both'?(lines[id]??notes.map(n=>n.id)):notes.map(n=>n.id)
    if(part!=='both'){
      const cue=page.words().flat(Infinity).join(' ')
      if(id==='metric') assert.match(cue,part==='low'?/six low notes/i:/three silent beats/i)
      else assert.match(cue,part==='low'?/low line/i:/high line/i)
    }
    stale(null)
    assert(page.busy)
    for (const t of new Set(notes.map(q=>q.t))) {
      const i=line.findLast(i=>p.pieces[i].t<=t)
      const at=p.pieces[i]
      clock.tick(t+.01)
      const ct=[id,key,inst,part,t].join(' ')
      const raised=focus(), stops=neck(), light=echo()
      function verify(shown) {
        assert.deepEqual(shown,[i],ct)
        assert(stops.length)
        for(const n of stops){
          assert.equal(n.name,at.name,ct)
          assert.equal(n.midi,model.instrument(state).midi[n.s]+n.f)
          assert.equal((n.midi-at.midi)%12+0,0,ct)
          if(inst==='guitar') assert.equal(n.midi,at.midi,ct)
          assert.equal(!!light[kit.keyOf(n.s,n.f)],t+.01<at.t+at.d,ct+' neck glow')
        }
      }
      verify(raised)
      if(i!==rest) {
        assert.throws(()=>verify([rest]),assert.AssertionError)
        planted++
      }
      for(const q of p.pieces) {
        const ringing=notes.some(n=>n.id===q.id && t+.01>=n.t && t+.01<n.t+n.d)
        assert.equal(!!light[kit.keyOf(15,q.id)],ringing,ct+' paper')
      }
      attacks++
    }
    if(part==='both') page.stop()
    else clock.tick(clock.plan.length)
    assert.deepEqual(focus(),[finger])
    assert.deepEqual(echo(),{})
    assert(!page.busy)
  }
  press('Ask again')
  page.play()
  clock.tick(.05)
  assert.deepEqual([focus(),neck(),echo()],[[],[],{}])
  press('Show me')
  page.stop()
  assert.deepEqual(answers,[])
  for(const [i,option] of choices(id,p).entries()){
    press('Ask again')
    targets(page)[i].onclick()
    page.stop()
    assert.deepEqual(answers.at(-1),[id,option.right])
    assert.equal(answers.length,i+1)
  }
  pagesTried++
}
for(const id in far) for(const key of keys) {
  check(id,key,'guitar',0)
  check(id,key,'ukulele',5)
}
console.log(pagesTried,'pages,',attacks,'attacks,',planted,'frozen notes caught')
