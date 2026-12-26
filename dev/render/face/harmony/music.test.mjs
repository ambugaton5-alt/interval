// node harmony/music.test.mjs
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
const {model,'harmony/music':{arrange,borrow},'harmony/studies':{study,words},
  'harmony/listen':{recording,idFor}}=await engines.load('model','harmony/music','harmony/studies','harmony/listen')
const stats={rigs:0,pages:0,song:0,frets:0,missing:0,events:0,caught:0}
const pitch=n=>'C D EF G A B'.indexOf(n[0])+({'':0,'♭':-1,'♯':1,'𝄫':-2,'𝄪':2})[n.slice(1)]
const pc=n=>(pitch(n)+12)%12
const order=(a,b)=>a-b

function rig(t,hand) {
  const it=model.instrument(model.clean({inst:t.instrument,tuning:t.id,hand,capo:0}))
  const open=t.notes.map(n=>pitch(n.slice(0,-1))+12*(1+Number(n.at(-1))))
  const notes=new Map()
  open.forEach((m,s)=>{
    for (let f=t.starts[s];f<=it.frets;f++,m++) {
      if (!notes.has(m)) notes.set(m,[])
      notes.get(m).push({s,f,midi:m})
    }
  })
  // Try the physical stops for each voice, regardless of string order.
  function reachable(score,flex) {
    const opts=score.map((m,i)=>(notes.get(m)??[]).concat(flex&&i&&m-score[0]<=7?notes.get(m+12)??[]:[]))
    function next(i,used,held) {
      const low=Math.min(...held)
      if (Math.max(...held)-low>(it.family==='bass' && low<5?2:3)) return false
      return i===score.length || opts[i].some(({s,f})=>!used.includes(s) &&
        next(i+1,[...used,s],f===t.starts[s]?held:[...held,f]))
    }
    return next(0,[],[])
  }
  return {it,notes,reachable}
}

function layout(r,source,page) {
  const {word,columns,shift}=page
  assert.equal(columns.length,source.columns.length)
  assert.ok(Number.isInteger(shift/12))
  if (word==='ostinato') {
    const bass=columns.map(c=>c.hand?.[0].s)
    const breaks=([a,b,c])=>new Set([a,b,c].filter(s=>s!=null)).size>1
    assert.equal(page.broken,breaks(bass)||breaks(bass.slice(3)))
  }
  const flex=source.borrowed && ['roman-numerals','nashville','chord-function','vamp'].includes(word)
  for (const [i,c] of columns.entries()) {
    const a=source.columns[i], score=a.notes.map(n=>n+shift)
    assert.deepEqual([c.title,c.detail,c.role,c.root],[a.title,a.detail,a.role,a.root])
    assert.equal(c.notes[0],score[0],'bass')
    if (flex) {
      assert.deepEqual(c.notes.map(n=>n%12).sort(order),score.map(n=>n%12).sort(order))
      assert.ok(c.notes.every(n=>score.includes(n)||score.includes(n-12)))
    } else assert.deepEqual(c.notes,score)
    assert.deepEqual(c.names.map(pc),c.notes.map(n=>n%12),'spelling')
    assert.deepEqual(c.names,flex?c.notes.map(n=>a.names[score.findIndex(m=>m%12===n%12)]):a.names)
    assert.equal(c.names[c.mark],a.names[a.mark],'raised note')
    if (!flex) assert.equal(c.mark,a.mark)
    assert.equal(Boolean(c.hand),r.reachable(score,flex),'grip')
    if (!c.hand) continue
    assert.equal(new Set(c.hand.map(p=>p.s)).size,c.notes.length)
    const held=[]
    for (const [j,m] of c.notes.entries()) {
      const p=c.hand[j]
      assert.deepEqual(p,r.notes.get(m).find(q=>p.s===q.s),'fret')
      if (p.f!==r.it.starts[p.s]) held.push(p.f)
    }
    assert.ok(Math.max(...held)-Math.min(...held)<=(r.it.family==='bass'&&Math.min(...held)<5?2:3))
  }
}

function listen(page,options,events) {
  const {one,part}=options,{word,columns}=page
  const ms=({vamp:780,ground:540,ostinato:390,'rhythm-changes':1650})[word]??1080
  let at=0
  for (const [i,c] of columns.entries()) {
    if (one!=null && i!==one) continue
    const slots=[c.mark,...c.notes.map((_,j)=>j).filter(j=>j!==c.mark)]
    for (const [j,midi] of c.notes.entries()) {
      const id=i+8*slots.indexOf(j)
      assert.equal(idFor(i,j,c.mark),id)
      assert.ok(id>=0 && id<32)
      if (part==='mark'&&j!==c.mark || part==='bass'&&j || part==='top'&&j!==c.notes.length-1) continue
      const held=word==='ostinato' && !j && one==null
      if (held && i%3) continue
      const e=events[at++], stop=c.hand?.[j]
      assert.deepEqual([e.id,e.midi,e.part],[id,midi,j],'recorded voice')
      assert.equal(e.s,held?String(stop?.s??0):stop?.s)
      assert.equal(e.f,stop?.f)
      assert.ok(Math.abs(e.t*1000-(one!=null?0:ms*i))<1e-6)
      assert.ok(Math.abs(e.d*1000-(one!=null?1200:held?1138.8:word==='rhythm-changes'?1120:ms*.84))<1e-6)
    }
  }
  assert.equal(at,events.length)
}

// Read the chart independently in G. Keep slash basses, repeated events,
// and the omitted fifth in the written account of a four-voice ninth.
const song=names=>names.split(' ').map(name=>({name}))
const chart=song('Em C G D')
const examples=[]
for (const word of words) for (const alt of [false,true]) {
  for (const key of 'C Db D Eb E F Fs G Ab A Bb B Cs Gb Cb'.split(' ')) examples.push(study(word,key,alt))
  const page=borrow(word,'G',chart,alt)
  assert.ok(page.borrowed)
  const {columns:c}=page
  const titles=c.map(q=>q.title).join(' ')
  if (word==='vamp') assert.equal(titles,alt?'Em Em Em Em':'Em C Em C')
  if (word==='ostinato') assert.equal(titles,'G B G G B G')
  if (word==='ground') assert.equal(c.map(q=>q.detail).join(' '),'E C G D E C G D')
  if (word==='rhythm-changes') assert.equal(titles,'Em7 E7')
  if (word==='gospel') assert.equal(titles,alt?'C G/D':'C C♯°7 G/D')
  examples.push(page)
}
for (const [input,symbols,roman,numbers,jobs] of [
  ['Em C G D','Em C G D','vi IV I V','6m 4 1 5','vi Away Home Tension'],
  ['G/B D7/F# G/B Gmaj7','G/B D7/F♯ G/B Gmaj7','I/3 V7/7 I/3 Imaj7','1/3 5⁷/7 1/3 1maj7','Home Tension Home Home'],
  ['Am7 Bm7b5 D7 Gmaj7','Am7 Bm7♭5 D7 Gmaj7','ii7 iiiø7 V7 Imaj7','2m7 3m7♭5 5⁷ 1maj7','Away iiiø7 Tension Home']
]) for (const [word,expected] of [['roman-numerals',roman],['nashville',numbers],['chord-function',jobs]]) {
  const page=borrow(word,'G',song(input))
  assert.equal(page.columns.map(c=>c.title).join(' '),symbols)
  assert.equal(page.columns.map(c=>c.detail).join(' '),expected)
  for (const c of page.columns) {
    assert.equal(c.notes[c.mark]%12,c.root)
    assert.equal(c.names[0],c.title.split('/')[1]??c.names[c.mark])
  }
  examples.push(page)
}
const ninth=borrow('roman-numerals','G',song('D9'))
assert.deepEqual(ninth.columns[0].omitted,['A'])
assert.deepEqual(ninth.columns[0].names,['D','E','F♯','C'])
examples.push(ninth)
const signs=borrow('roman-numerals','G',song('F#dim F#dim7 F#m7b5 Baug'))
assert.deepEqual(signs.columns.map(c=>c.detail),['vii°','vii°7','viiø7','III+'])
examples.push(signs)
assert.equal(borrow('ground','C',[]),null)
assert.equal(borrow('vamp','C',song('N.C.')),null)
assert.deepEqual(chart,song('Em C G D'))

for (const id of ['standard','sevenString','eightString','bassStandard','ukuleleHighG','banjoOpenG','openD','openG'])
  for (const hand of ['left','right']) {
    const r=rig(IntervalInstruments.TUNINGS.find(t=>t.id===id),hand)
    stats.rigs++
    for (const source of examples) {
      const page=arrange(r.it,source)
      layout(r,source,page)
      stats.pages++
      if (source.borrowed) stats.song++
      for (const c of page.columns) if (c.hand) stats.frets+=c.hand.length
      else stats.missing++
      for (const o of [{},{part:'bass'},{part:'top'},{part:'mark'},...page.columns.map((_,one)=>({one}))]) {
        const events=recording(page,o)
        listen(page,o,events)
        stats.events+=events.length
      }
    }
  }

const r=rig(IntervalInstruments.TUNINGS.find(t=>t.id==='standard'),'right')
const item=borrow('roman-numerals','G',chart), page=arrange(r.it,item)
function plant(fn) { assert.throws(fn,assert.AssertionError); stats.caught++ }
for (const edit of [c=>c.title='E',c=>c.names[1]='A',c=>c.mark=1,c=>c.hand=null,c=>c.hand[0].f++]) {
  const bad=structuredClone(page)
  edit(bad.columns[0])
  plant(()=>layout(r,item,bad))
}
for (const prop of ['id','midi','part','s','f','t','d']) {
  const bad=recording(page)
  bad[0][prop]++
  plant(()=>listen(page,{},bad))
}
console.log(stats)
