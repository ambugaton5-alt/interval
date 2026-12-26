// node first-neck.test.mjs
// Exercise the actual picture adapter. A tiny SVG records its buttons, and
// the clock advances only when the test calls the callback given to play().
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
import { pictures, keys } from './index.js'
import { answerId, choices } from './first-questions.js'
import { places } from './far.js'

const { kit, model, 'idea-pictures': { more, PICTURES } } = await engines.load('model','idea-pictures')
const { keyOf } = kit
const plates = PICTURES.map(({id})=>keys.map(key=>({id,p:pictures[id](key)})))
const n = { rigs:0, registers:0, shifted:0, pages:0, presses:0, chords:0, holds:0, faults:0 }
function plant(check) {
  assert.throws(check,assert.AssertionError)
  n.faults++
}
const noop = ()=>{}
const g = { k:3.2,pic:{x:0,y:0,w:1240,h:500},back:x=>x/3.2,up:y=>y/3.2 }
globalThis.document = {createElementNS:()=>({style:{},setAttribute(k,v){this[k]=v}})}
function targets(page) {
  const nodes=[]
  page.draw(g,{contains:()=>false,replaceChildren:noop,append:r=>nodes.push(r)})
  return nodes
}

// An independent register table. Walk out from the written pitch in whole
// octaves, looking for the first register with any playable strings.
function keyboard(it) {
  const at = new Map()
  it.midi.forEach((open,s)=>{
    for (let f=0; f<=it.frets; f++) {
      if (f<it.starts[s] || f<it.capo) continue
      const midi=open+f
      if (!at.has(midi)) at.set(midi,[])
      at.get(midi).push({s,f,midi})
    }
  })
  const nearest = new Map()
  for (const midi of new Set(plates.flat(2).flatMap(({p})=>p.pieces.map(q=>q.midi)))) {
    for (let d=0; d<128; d+=12) {
      const list = d ? [...at.get(midi-d)??[],...at.get(midi+d)??[]] : at.get(midi)
      if (list?.length) { nearest.set(midi,list); break }
    }
    assert(nearest.has(midi))
  }
  return nearest
}

function desk(st,id,tonic) {
  let page,state=st
  const actions = new Map(), guesses = []
  const clock = {
    stop(){this.on=null},
    async play(owner,build,tempo,frame) {
      assert.equal(tempo,60)
      this.on=owner
      this.plan=build(0)
      this.frame=frame
      assert.equal(build(1).events.length,0,'the example must stop')
      return true
    },
    to(beat){this.frame({beat,plan:this.plan})}
  }
  const P = {state:()=>state,instrument:()=>model.instrument(state),board:()=>({wake:noop}),
    rhythm:clock,redraw:noop,open_:noop,loopOf:noop,wide:t=>t.length*56,
    el:(_tag,_props,...text)=>text}
  const K = {piece:(f,p,role,label,more)=>({s:15,f,p,role,label,...more}),
    hush:()=>page.stop(),settleOn:(...args)=>guesses.push(args),head:noop,homeKey:noop,homes:noop,
    playKeyOf:noop,key:(name,act)=>{actions.set(name,act)},songs:noop,words:noop}
  page=more(P,K).picture({id,tonic})
  state=model.clean({...state,...page.begin()})
  for (const k of ['inst','tuning','capo','hand']) assert.equal(state[k],st[k])
  assert.equal(state.tonic,tonic)
  const scene=()=>page.scene(state)
  const light=()=>{const into={}; page.echo(into); return Object.keys(into).filter(k=>into[k]).map(Number)}
  function press(name) {
    actions.clear()
    page.words()
    assert(actions.has(name),id+' lacks '+name)
    actions.get(name)()
  }
  return {page,clock,scene,light,press,guesses}
}

// Single notes share the neck with their own phrase. Chords use just their
// written strings, even when another grip elsewhere contains the same note.
function phrase(id,i) {
  switch (id) {
    case 'minors': return Math.floor(i/8)
    case 'motif': return Math.floor(i/4)
    case 'form': return i<8?0:i<14?1:2
    case 'target': return i<9?0:1
    default: return 0
  }
}
const address = a=>keyOf(a.s,a.f)
const contact = q=>({s:6-q.string,f:q.fret,midi:q.midi,label:q.name})
function guitar(id,p,q) {
  const group = p.play.filter(r=>r.t===q.t)
  const line = group.length>1 ? group : p.play.filter(r=>
    phrase(id,r.id)===phrase(id,q.id) && !p.play.some(z=>z.t===r.t && z!==r))
  return [...new Map(line.map(r=>{
    const note=contact(r)
    return [address(note),note]
  })).values()]
}
function checkNeck(notes,expected,raised) {
  assert.equal(notes.length,expected.length,'missing or extra note on neck')
  for (const e of expected) {
    const q=notes.find(z=>z.s===e.s && z.f===e.f)
    assert(q,'wrong string or fret')
    assert.equal(q.midi,e.midi)
    assert.equal(q.label,e.label)
    assert.equal(q.solid,address(q)===raised)
  }
}
function checkLight(lit,notes,stops) {
  assert.deepEqual(new Set(lit),new Set([...notes.map(q=>keyOf(15,q.id)),...stops.map(address)]))
}
function hidden(neck,pieces,lit) {
  assert.equal(neck.length,0)
  assert.equal(pieces.length,0)
  assert.equal(lit.length,0)
}

function follow(desk,id,p) {
  const {page,scene,clock,light}=desk
  for (const t of new Set(p.play.map(q=>q.t))) {
    const chord=p.play.filter(q=>q.t===t)
    const off=Math.min(...chord.map(q=>q.d+t))
    clock.to(t+.001)
    const focus=page.loose(g).filter(q=>q.solid)
    assert.equal(focus.length,1)
    const lead=chord.find(q=>q.id===focus[0].f)
    assert(lead,'raised note from another moment')
    if (id==='bass'||id==='pedal') assert.equal(lead.midi,Math.min(...chord.map(q=>q.midi)))
    if (id==='tritone') {
      const middle = [...chord].sort((a,b)=>a.midi-b.midi)[1]
      const check = q=>assert.equal(q.id,middle.id,'follow the middle voice through the resolution')
      check(lead)
      plant(()=>check(chord.at(-1)))
    }
    checkNeck(scene().notes,guitar(id,p,lead),address(contact(lead)))
    const stops=chord.map(contact)
    checkLight(light(),chord,stops)
    clock.to(off-.02)
    const held=light()
    checkLight(held,chord,stops)
    plant(()=>checkLight(held.slice(1),chord,stops))
    clock.to(off+.001)
    checkLight(light(),[],[])
    n.chords++
    n.holds+=chord.length
  }
}

function inspect(st,nearest,id,p,studio,index) {
  const tonic=p.key.replace('♯','s').replace('♭','b')
  const deskRun=desk(st,id,tonic)
  const {page,scene,clock,light,press,guesses}=deskRun
  const answer=answerId(id,p)
  const lifted=()=>page.loose(g).filter(q=>q.solid).map(q=>q.f)
  assert.deepEqual(lifted(),[answer],id+' opens on the worked example')
  assert(scene().notes.length)
  assert(!page.busy && !clock.plan)
  press('Ask again')
  assert(!page.busy && !clock.plan)
  const options=targets(page)
  assert.deepEqual(options.map(q=>q['aria-label']),choices(id,p).map(q=>q.text))
  page.play()
  clock.to(.1)
  hidden(scene().notes,page.loose(g),light())
  if (studio) plant(()=>hidden([],[],[keyOf(15,answer)]))
  const stale=clock.frame
  const choice=index%options.length
  options[choice].onclick()
  assert.deepEqual(guesses,[[id,choices(id,p)[choice].right]])
  const visible=targets(page)
  assert.equal(visible.length,p.pieces.length)
  assert.deepEqual(lifted(),[answer])
  if (studio) follow(deskRun,id,p)
  clock.to(clock.plan.length)
  assert(!page.busy)
  assert.deepEqual(lifted(),[answer])

  for (const q of p.play) {
    const button=visible[q.id]
    assert.equal(+button['data-index'],q.id)
    button.onclick()
    assert(page.busy)
    stale(null)
    assert(page.busy,'old clock stopped new note')
    const [on,off]=clock.plan.events
    assert.equal(clock.plan.events.length,2)
    assert.equal(on.k,'pluck')
    assert.equal(on.t,0)
    assert.equal(on.n,q.midi)
    assert.equal(on.s,6-q.string)
    assert.equal(off.k,'damp')
    assert.equal(off.s,on.s)
    clock.to(off.t-.01)
    const stops=studio?[contact(q)]:nearest.get(q.midi)
    checkLight(light(),[q],stops)
    // Read every scene on the studio instrument. Rotate one extra scene
    // through the other setups in addition to the displayed answer.
    if (studio || q.id===answer || q.id===index%p.pieces.length) {
      const expected=studio?guitar(id,p,q):stops.map(r=>({...r,label:q.name}))
      const raised=studio?address(contact(q)):undefined
      const notes=scene().notes
      checkNeck(notes,expected,raised)
      assert.deepEqual(lifted(),[q.id])
      if (studio) plant(()=>checkNeck([{...notes[0],f:-1},...notes.slice(1)],expected,raised))
      const delta=stops[0].midi-q.midi
      if (delta) {
        const explanation=page.words().flat(Infinity).join(' ')
        const octaves=Math.abs(delta)===12?'one octave':Math.abs(delta/12)+' octaves'
        assert(explanation.includes(octaves+(delta>0?' above':' below')))
        plant(()=>checkNeck(notes.map(z=>({...z,midi:q.midi})),expected,raised))
      }
    }
    page.stop()
    n.presses++
  }
  page.fresh()
  assert.deepEqual(lifted(),[answer])
  press('Ask again')
  page.fresh()
  assert.equal(page.loose(g).length,0)
  press('Show me')
  assert.deepEqual(lifted(),[answer])
  assert.equal(guesses.length,1,'asking for an example recorded a guess')
  page.stop()
  n.pages++
}

assert.equal(plates.length,12)
for (const inst of kit.INSTRUMENTS) {
  const tunings=model.controls(model.clean({inst})).find(q=>q.id==='tuning').items
  for (const {id:tuning} of tunings) for (let capo=0;capo<10;capo++) {
    const st=model.clean({inst,tuning,capo,hand:capo%2?'left':'right'})
    const it=model.instrument(st), nearest=keyboard(it)
    const studio=inst==='guitar' && tuning==='standard' && !capo
    for (const [i,versions] of plates.entries()) {
      for (const [j,{id,p}] of versions.entries()) {
        for (const q of p.pieces) {
          const notes=places(it,q)
          assert.deepEqual(notes,nearest.get(q.midi))
          if (notes[0].midi!==q.midi) n.shifted++
          n.registers++
        }
        if (studio || j===(n.rigs+i)%keys.length) inspect(st,nearest,id,p,studio,n.rigs+i)
      }
    }
    n.rigs++
    await Promise.resolve()
  }
}
assert.equal(n.rigs,320)
console.log(n)
