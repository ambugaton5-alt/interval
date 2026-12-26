// node pitch/music.test.mjs
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
const {model,'pitch/studies':{study,words},'pitch/music':{arrange,borrow,recording,pitchName,frequency}}=
  await engines.load('model','pitch/studies','pitch/music')

const stats={studies:0,rigs:0,pages:0,borrowed:0,notes:0,stops:0,events:0,caught:0}
const keys='C Db D Eb E F Fs G Ab A Bb B'.split(' ')
const offset={'':0,'♭':-1,'♯':1,'𝄫':-2,'𝄪':2}
const written=name=>'C D EF G A B'.indexOf(name[0])+offset[name.slice(1)]
function midi(full) {
  const [,label,octave]=/^([A-G][♭♯𝄪𝄫]?)(-?\d+)$/u.exec(full)
  return written(label)+12*(Number(octave)+1)
}
function rig(t,hand,capo) {
  const it=model.instrument(model.clean({inst:t.instrument,tuning:t.id,hand,capo}))
  const rows=t.notes.map((name,s)=>{
    const at=new Map()
    let pitch=midi(name)
    for (let f=t.starts[s];f<=it.frets;f++,pitch++) if (f>=capo) at.set(pitch,f)
    return at
  })
  const open=rows.map(row=>row.values().next().value)
  function reaches(tones) {
    if (tones.length===1) return rows.some(row=>row.has(tones[0]))
    const options=tones.map(m=>rows.flatMap((r,s)=>r.has(m)?[{s,f:r.get(m)}]:[]))
    if (options.some(a=>!a.length)) return false
    // The register examples have at most three voices. Move a single
    // hand window up the physical neck. Open strings stay available.
    for (let low=1;low<=it.frets;low++) {
      const high=low+(t.instrument==='bass' && low<5 ? 2 : 3)
      function pick(i,used) {
        return i===tones.length || options[i].some(({s,f})=>!used.includes(s) &&
          (f===open[s] || (low<=f && f<=high)) && pick(i+1,[...used,s]))
      }
      if (pick(0,[])) return true
    }
    return false
  }
  return {it,rows,reaches,open}
}

// The study tests check each original written score. Here read every
// printed note back as a pitch and compare it with both peg and attack.
function layout(r,page,word,source,song) {
  const {columns,shift,absent}=page
  assert.equal(page.word,word)
  assert.ok(Number.isInteger(shift/12))
  if (song || ['frequency','timbre','octave-number'].includes(word)) assert.equal(shift,0)
  assert.equal(columns.length,source.columns.length)
  assert.equal(page.focus,source.focus)
  assert.equal(page.root,song?.root??(word==='register'?source.columns[0].notes[0]%12:undefined))
  const missing=[], repeated=new Map()
  let id=0
  for (const [i,col] of columns.entries()) {
    const score=source.columns[i], tones=score.notes.map(n=>n+shift)
    const possible=r.reaches(tones)
    if (!possible) missing.push(col)
    assert.equal(col.length,tones.length)
    const held=[], strings=new Set()
    for (const [j,p] of col.entries()) {
      const label=score.names[j], m=tones[j]
      assert.deepEqual([p.i,p.j,p.id],[i,j,id++],'piece address')
      assert.equal(p.voice,score.voice)
      assert.equal(p.name,label,'letter')
      assert.equal(p.full,label+((m-written(label))/12-1),'written octave')
      assert.equal(midi(p.full),m,'printed pitch')
      assert.equal(p.midi,m,'score pitch')
      assert.equal(Boolean(p.stop),possible,'reach')
      if (!possible) { assert.equal(p.stop,null); continue }
      const {s,f}=p.stop
      assert.equal(r.rows[s]?.get(m),f,'physical fret')
      assert.equal(p.stop.midi,m)
      assert.ok(!strings.has(s),'two voices on one string')
      strings.add(s)
      if (f!==r.open[s]) held.push(f)
      if (col.length===1) {
        if (repeated.has(m)) assert.deepEqual(p.stop,repeated.get(m),'same pitch on same fret')
        repeated.set(m,p.stop)
      }
      const original=song?.notes.find(n=>n.n===m)
      if (original && (['note-name','frequency','timbre','octave-number','enharmonic'].includes(word) ||
        word==='register' && i===0)) {
        assert.deepEqual([s,f],[original.s,original.f],'original grip')
      }
    }
    const low=Math.min(...held)
    assert.ok(Math.max(...held)-low<=(r.it.family==='bass' && low<5?2:3))
  }
  if (['sharp','flat','natural','accidental','chromatic'].includes(word) &&
    r.rows.some(row=>columns.every(([p])=>row.has(p.midi)))) {
    const first=columns[0][0]
    for (const [p] of columns) {
      assert.equal(p.stop.s,first.stop.s,'keep the line on one string')
      assert.equal(p.stop.f-first.stop.f,p.midi-first.midi,'one fret per half step')
    }
  }
  assert.deepEqual(absent,missing)
}

// Timings in milliseconds, independent of the player's seconds and gate.
const beats={
  chromatic:[310,260.4],'note-name':[460,386.4],register:[1520,1276.8],
  timbre:[1520,1276.8],frequency:[1520,1276.8]
}
function attack(event,p,word,only=false) {
  const [step,gate]=beats[word]??[920,772.8]
  const start=word==='accidental' && p.i===2 ? 2180 : step*p.i
  assert.equal(event.id,p.id)
  assert.equal(event.part,p.j)
  assert.equal(event.midi,midi(p.full),'sounding pitch')
  assert.deepEqual([event.s,event.f],[p.stop?.s,p.stop?.f])
  assert.equal(event.voice,word==='frequency'?'pure':word==='timbre'?['neck','bridge'][p.i]:undefined)
  assert.ok(Math.abs(event.t*1000-(only?0:start))<1e-7,'onset')
  assert.ok(Math.abs(event.d*1000-(only?1300:gate))<1e-7,'duration')
}
function run(r,word,source,song) {
  const page=arrange(r.it,word,source,song)
  layout(r,page,word,song?borrow(word,source,song):source,song)
  const events=recording(page), pieces=page.columns.flat()
  assert.equal(events.length,pieces.length)
  for (const column of page.columns) {
    const channels=column.map(p=>events[p.id].s??events[p.id].part)
    assert.equal(new Set(channels).size,channels.length,'one sample channel per voice')
    assert.ok(channels.every(s=>s>=0 && s<r.it.n))
  }
  for (const [index,p] of pieces.entries()) {
    attack(events[index],p,word)
    const one=recording(page,p.id)
    assert.equal(one.length,1)
    attack(one[0],p,word,true)
    stats.events+=2
    stats.notes++
    if (p.stop) stats.stops++
  }
  stats.pages++
  if (song) stats.borrowed++
  return page
}

const studies=[]
for (const key of keys) for (const word of words) {
  const a=study(word,key)
  studies.push([word,a])
  if (a.option) studies.push([word,study(word,key,true)])
}
assert.equal(studies.length,180)
stats.studies=studies.length
const tunings=IntervalInstruments.TUNINGS
for (const tuning of tunings) for (const [hand,capo] of [['right',0],['left',3]]) {
  const r=rig(tuning,hand,capo)
  stats.rigs++
  for (const [word,source] of studies) run(r,word,source)
}
for (const [label,m] of [['B♯3',60],['B𝄪3',61],['C♭4',59],['C𝄫4',58]])
  assert.equal(pitchName(label.slice(0,-1),m),label)
for (let m=0;m<128;m++) {
  const hz=16.351597831287414*2**((m-12)/12)
  assert.equal(frequency(m),(Math.round(hz*100)/100)+' Hz')
}

// Two actual grips. E minor has no black keys. F♯ major has no white
// keys. Both force a spelling decision when altering a plain letter.
const guitar=rig(tunings.find(t=>t.id==='standard'),'right',0)
const arrangements={
  Em:{
    root:4,grip:[0,2,2,0,0,0],
    'note-name':'E2 B2 E3 G3 B3 E4',sharp:'E2 E♯2',flat:'B2 B♭2',natural:'E♯2 E2',
    accidental:'G♯3 G♯3 G3',enharmonic:'A♯2 B♭2',chromatic:'E2 F2 F♯2 G2 G♯2 A2 A♯2 B2',
    'octave-number':'E2 E3 E4',register:'E2+B2+E3 E3+B3+E4',frequency:'E2 E3',timbre:'E2 E2'
  },
  'F♯':{
    root:6,grip:[2,4,4,3,2,2],
    'note-name':'F♯2 C♯3 F♯3 A♯3 C♯4 F♯4',sharp:'F2 F♯2',flat:'F2 F♭2',natural:'F♯2 F2',
    accidental:'F2 F2 F♯2',enharmonic:'F♯2 G♭2',chromatic:'F♯2 G2 G♯2 A2 A♯2 B2 C3 C♯3',
    'octave-number':'F♯2 F♯3 F♯4',register:'F♯2+C♯3+F♯3 F♯3+C♯4+F♯4',frequency:'F♯2 F♯3',timbre:'F♯2 F♯2'
  }
}
// Check all five modes accepted by songAt, including a completely
// borrowed chord. Its first two attacks can supply the altered note.
const modes={
  major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],
  phrygian:[0,1,3,5,7,8,10],mixolydian:[0,2,4,5,7,9,10]
}
function bar(page,song,home,scale) {
  const [a,b,c]=page.columns.flat()
  const letters='CDEFGAB', tonic=letters.indexOf(keys[home][0])
  const degree=m=>modes[scale].indexOf((m-home+12)%12)
  assert.equal(a.full,b.full)
  assert.equal(a.name[0],c.name[0])
  assert.equal(a.full.at(-1),c.full.at(-1))
  assert.equal(Math.abs(a.midi-c.midi),1)
  assert.ok(degree(c.midi)>=0,'bar line must restore the signature')
  assert.equal(c.name[0],letters[(tonic+degree(c.midi))%7])
  const inKey=song.notes.some(p=>degree(p.n)>=0)
  assert.ok(song.notes.some(p=>p.n===(inKey?c.midi:a.midi)),'actual chord tone')
  assert.deepEqual(page.absent,[],'reachable accidental')
}
function songBars(song) {
  for (const [home,key] of keys.entries()) for (const scale of Object.keys(modes)) {
    const page=run(guitar,'accidental',study('accidental',key),{...song,scale})
    bar(page,song,home,scale)
  }
}
for (const [name,row] of Object.entries(arrangements)) {
  const notes=row['note-name'].split(' ').map((n,s)=>({n:midi(n),s,f:row.grip[s],name:n.slice(0,-1)}))
  const song={name,notes,root:row.root}, before=structuredClone(song)
  for (const word of words) {
    const score=study(word,'G'), adapted=borrow(word,score,song)
    assert.equal(adapted.option,null)
    assert.ok(adapted.answer.includes(name))
    const page=run(guitar,word,score,song)
    assert.equal(page.columns.map(c=>c.map(p=>p.full).join('+')).join(' '),row[word],name+' '+word)
    if (name==='Em' && word==='flat')
      assert.deepEqual(page.columns.flat().map(p=>p.stop),[{s:1,f:2,midi:47},{s:1,f:1,midi:46}])
    if (name==='Em' && word==='accidental') {
      const [a,b,c]=page.columns
      plant(()=>bar({...page,columns:[a,c,c]},song,7,'major'))
      plant(()=>bar({...page,columns:[a,b,b]},song,7,'major'))
    }
    if (word==='enharmonic') {
      // In open Em, go down one fret from the B on string five. Going
      // below the open low E instead would take both names off the guitar.
      const fret=name==='Em'?{s:1,f:1,midi:46}:{s:0,f:2,midi:42}
      assert.deepEqual(page.columns.flat().map(p=>p.stop),[fret,fret])
      assert.deepEqual(page.absent,[])
    }
    if (word==='chromatic') {
      // A physically valid last note from the actual grip would jump to
      // another string halfway through an exercise on consecutive frets.
      const bad=structuredClone(page), {s,f,n}=notes[1]
      assert.equal(bad.columns.at(-1)[0].midi,n)
      bad.columns.at(-1)[0].stop={s,f,midi:n}
      plant(()=>layout(guitar,bad,word,adapted,song))
    }
  }
  songBars(song)
  assert.deepEqual(song,before)
}
songBars({name:'D♭',root:1,notes:['D♭3','A♭3','D♭4','F4','A♭4'].map((p,i)=>
  ({s:i+1,f:[4,6,6,6,4][i],n:midi(p),name:p.slice(0,-1)}))})

function plant(check) {
  assert.throws(check,assert.AssertionError)
  stats.caught++
}
const score=study('enharmonic'), page=arrange(guitar.it,'enharmonic',score)
for (const patch of [{i:0},{j:2},{id:0},{name:'F♯'},{full:'G♭5'},{midi:78},{stop:null},
  {stop:{s:5,f:1,midi:66}},{stop:{s:4,f:7,midi:66}}]) {
  const bad=structuredClone(page)
  Object.assign(bad.columns[1][0],patch)
  plant(()=>layout(guitar,bad,'enharmonic',score))
}
const p=page.columns[1][0], e=recording(page)[1]
for (const patch of [{midi:65},{t:0},{d:1},{voice:'pure'},{id:0},{f:0},{part:1}])
  plant(()=>attack({...e,...patch},p,'enharmonic'))
console.log(stats)
