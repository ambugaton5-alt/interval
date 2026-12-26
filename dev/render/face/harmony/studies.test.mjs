import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
const {model, 'harmony/studies':{study,words}, 'harmony/hand':{place}}=
  await engines.load('model','harmony/studies','harmony/hand')
const guitar=model.instrument(model.clean({inst:'guitar',tuning:'standard'}))
const scales=[
  'C D E F G A B', 'D♭ E♭ F G♭ A♭ B♭ C', 'D E F♯ G A B C♯',
  'E♭ F G A♭ B♭ C D', 'E F♯ G♯ A B C♯ D♯', 'F G A B♭ C D E',
  'F♯ G♯ A♯ B C♯ D♯ E♯', 'G A B C D E F♯', 'A♭ B♭ C D♭ E♭ F G',
  'A B C♯ D E F♯ G♯', 'B♭ C D E♭ F G A', 'B C♯ D♯ E F♯ G♯ A♯',
  'C♯ D♯ E♯ F♯ G♯ A♯ B♯', 'G♭ A♭ B♭ C♭ D♭ E♭ F', 'C♭ D♭ E♭ F♭ G♭ A♭ B♭'
].map(s=>s.split(' '))
const letters='CDEFGAB', natural=[0,2,4,5,7,9,11]
const accidentals=['𝄫','♭','','♯','𝄪']
function pitch(name) {
  const i=letters.indexOf(name[0]), sign=accidentals.indexOf(name.slice(1))
  assert.ok(i>=0&&sign>=0,name)
  return (natural[i]+sign+10)%12
}

// Independent chord analysis. Measure pitches from the root, inverting
// the fifth below it for the slash chord. Spell stacked thirds by letter.
// [root MIDI in C, root degree, suffix, intervals, letter steps, mark, role]
const chords={
  I:[48,1,'',[0,4,7,12],[0,2,4,0],0,'home'],
  IV:[41,4,'',[0,7,12,16],[0,4,0,2]],
  V:[43,5,'',[0,7,12,16],[0,4,0,2]],
  V7:[43,5,'7',[0,7,10,16],[0,4,6,2]],
  vi:[45,6,'m',[0,7,12,15],[0,4,0,2]],
  VI:[45,6,'',[0,7,12,16],[0,4,0,2],3,'colour'],
  i7:[50,2,'m7',[0,7,10,15],[0,4,6,2],0,'home'],
  IV7:[43,5,'7',[0,7,16,22],[0,4,2,6]],
  vi7:[45,6,'m7',[0,7,10,15],[0,4,6,2],3,'tone'],
  VI7:[45,6,'7',[0,7,10,16],[0,4,6,2],3,'colour'],
  ii7:[50,2,'m7',[0,7,10,15],[0,4,6,2],3,'tone'],
  II7:[50,2,'7',[0,7,10,16],[0,4,6,2],3,'colour'],
  passing:[42,4,'°7',[0,6,9,15],[0,4,6,2],0,'colour'],
  slash:[48,1,'',[-5,0,4,7],[4,0,2,4],0,'tone']
}
const layouts={
  'roman-numerals':[1,'I vi IV V','I VI IV V'],
  nashville:[3,'I IV V vi','I IV V vi'],
  'chord-function':[2,'I IV V7 I','I IV V7'],
  vamp:[2,'i7 IV7 i7 IV7','i7 i7 i7 i7'],
  ostinato:[3],ground:[4],
  'rhythm-changes':[1,'vi7 VI7','ii7 II7'],
  gospel:[1,'IV passing slash','IV slash']
}
function check(s,word,scale,alt) {
  const [focus,...sides]=layouts[word], key=pitch(scale[0])
  assert.equal(s.word,word)
  assert.equal(s.focus,focus)
  assert.match(s.question,/\?$/)
  assert.ok(s.title&&s.caption&&s.answer.length<175)
  assert.doesNotMatch(s.question+s.answer+s.caption,/undefined|NaN|null/)
  assert.equal(s.option.length,2)
  assert.equal(new Set(s.option).size,2)
  const {columns}=s
  const top=columns.map(c=>c.notes.at(-1)), bass=columns.map(c=>c.notes[0])
  if (word==='ostinato'||word==='ground') {
    const high=word==='ostinato'
    const above=high?[64,67,64,64,67,64]:[64,65,62,64,...(alt?[64,65,62,64]:[67,65,59,60])]
    const below=high?(alt?[45,45,45,48,48,48]:[48,48,48,45,45,45]):[48,50,43,48,48,50,43,48]
    assert.deepEqual(top,above.map(p=>p+key))
    assert.deepEqual(bass,below.map(p=>p+key))
    for (const c of columns) {
      const names=c.notes.map(n=>scale.find(t=>pitch(t)===n%12))
      assert.equal(c.notes.length,2)
      assert.deepEqual(c.names,names)
      assert.equal(c.root,null)
      assert.equal(c.title,names[1])
      assert.equal(c.detail,names[0])
      assert.equal(c.mark,high?1:0)
      assert.equal(c.role,names[c.mark]===scale[0]?'home':'tone')
    }
    return
  }
  const ids=sides[Number(alt)].split(' ')
  assert.equal(columns.length,ids.length)
  columns.forEach((c,i)=>{
    const id=ids[i], [m,degree,suffix,offsets,stack,mark=0,role='root']=chords[id]
    assert.equal(c.root,(m+key)%12)
    assert.deepEqual(c.notes,offsets.map(n=>n+m+key))
    assert.deepEqual(c.names.map(pitch),c.notes.map(n=>n%12))
    const letter=letters.indexOf(scale[degree-1][0])
    assert.deepEqual(c.names.map(n=>n[0]),stack.map(d=>letters[(letter+d)%7]))
    const root=c.names[offsets.indexOf(0)]
    assert.equal(c.title,root+suffix+(id==='slash'?'/'+scale[4]:''))
    assert.equal(c.mark,mark)
    assert.equal(c.role,role)
    const details={
      'roman-numerals':ids,vamp:ids,
      nashville:['1','4','5',alt?'6−':'6m'],
      'chord-function':['Home','Away','Tension','Home']
    }
    assert.equal(c.detail,details[word]?.[i]??c.names[mark])
  })
  if (word==='rhythm-changes') {
    assert.deepEqual(columns[0].notes.slice(0,3),columns[1].notes.slice(0,3))
    assert.equal(top[1]-top[0],1)
    assert.match(s.answer,/I–vi–ii–V.*bridge.*dominant sevenths/)
  }
  if (word==='gospel') {
    assert.deepEqual(bass.slice(1).map((m,i)=>m-bass[i]),alt?[2]:[1,1])
    assert.ok(columns.every(c=>c.notes.includes(key+48)))
  }
}

assert.deepEqual(words,Object.keys(layouts))
assert.throws(()=>study('notes'),RangeError)
let count=0,faults=0,fits=0
for (const scale of scales) {
  const tonic=scale[0].replace('♯','s').replace('♭','b')
  const questions=new Set()
  for (const word of words) for (const alt of [false,true]) {
    const s=study(word,tonic,alt)
    if (tonic==='C'&&!alt) assert.deepEqual(s,study(word))
    if (!alt) questions.add(s.question)
    check(s,word,scale,alt)
    count++
    const {shift,hands}=place(guitar,s.columns.map(c=>c.notes),{locked:true})
    assert.equal(shift,0)
    for (const [i,c] of s.columns.entries()) {
      assert.deepEqual(hands[i]?.map(p=>guitar.midi[p.s]+p.f),c.notes,[word,tonic,...c.notes].join(' '))
      fits++
      function plant(patch) {
        const columns=s.columns.with(i,{...c,...patch})
        assert.throws(()=>check({...s,columns},word,scale,alt),assert.AssertionError)
        faults++
      }
      plant({root:c.root===null?c.notes[0]%12:null})
      plant({mark:(c.mark+1)%c.notes.length})
      plant({detail:'?'})
      for (const [j,m] of c.notes.entries()) {
        plant({notes:c.notes.with(j,m+1)})
        plant({notes:c.notes.with(j,m+12)})
        // A different letter for exactly the same pitch must also fail.
        const letter=letters.indexOf(c.names[j][0])
        const other=natural.findIndex((p,k)=>k!==letter&&(m-p+2)%12<=4)
        if (other>=0) plant({names:c.names.with(j,letters[other]+accidentals[(m-natural[other]+2)%12])})
      }
    }
  }
  assert.equal(questions.size,words.length)
}
console.log(count,'harmony studies in 15 key spellings,',fits,'standard guitar grips,',faults,'planted errors caught')
