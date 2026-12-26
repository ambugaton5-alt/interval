import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
const {kit, 'pitch/studies':{words,study}}=await engines.load('pitch/studies')

// Independent written score. Spaces separate attacks, plus signs join voices.
const examples = {
  'note-name':['C4 D4 E4 F4 G4 A4 B4 C5'],
  sharp:['F4 F♯4'],
  flat:['B3 B♭3'],
  natural:['F♯4 F4','B♭3 B3'],
  accidental:['F♯4 F♯4 F4','B♭3 B♭3 B3'],
  enharmonic:['F♯4 G♭4'],
  chromatic:['C4 C♯4 D4 D♯4 E4 F4 F♯4 G4 G♯4 A4 A♯4 B4 C5',
    'C5 B4 B♭4 A4 A♭4 G4 G♭4 F4 E4 E♭4 D4 D♭4 C4'],
  'octave-number':['E2 E3 E4','B3 C4 D4'],
  register:['E2+B2+G3 E3+B3+G4'],
  timbre:['A4 A4'],
  frequency:['A3 A4']
}
const scales = [
  'C D E F G A B', 'D♭ E♭ F G♭ A♭ B♭ C', 'D E F♯ G A B C♯',
  'E♭ F G A♭ B♭ C D', 'E F♯ G♯ A B C♯ D♯', 'F G A B♭ C D E',
  'F♯ G♯ A♯ B C♯ D♯ E♯', 'G A B C D E F♯', 'A♭ B♭ C D♭ E♭ F G',
  'A B C♯ D E F♯ G♯', 'B♭ C D E♭ F G A', 'B C♯ D♯ E F♯ G♯ A♯'
].map(s=>s.split(' '))
const natural = {C:0,D:2,E:4,F:5,G:7,A:9,B:11}
const written = name => natural[name[0]] + ({'':0,'♭':-1,'♯':1,'𝄫':-2,'𝄪':2})[name.slice(1)]
const pitch = name => (written(name)+12)%12
const nameOf = (m,n) => {
  // Keep the written B or C in its proper octave even when its accidental
  // carries the sound over the boundary.
  const octave = (m-written(n))/12-1
  assert.ok(Number.isInteger(octave),'misspelled '+n+' for MIDI '+m)
  assert.equal(kit.octaveOf(m,kit.parse(n)),octave)
  return n+octave
}

function check(s,word,root,alt,scale=scales[root]) {
  const title=scale[0], changed=alt?-1:1
  const {columns,question,answer,option,focus}=s
  assert.ok(s.title && answer.length<=190 && answer.length>20)
  assert.match(question,/\?$/)
  assert.doesNotMatch(question+answer,/NaN|undefined|null/)
  assert.equal(focus,word==='note-name'?3:1)
  assert.equal(!!option,examples[word].length===2)
  if (option) assert.equal(new Set(option).size,2)
  const score=columns.map(({notes,names,voice})=>{
    assert.equal(notes.length,word==='register'?3:1)
    assert.equal(notes.length,names.length)
    assert.deepEqual(notes,notes.toSorted((a,b)=>a-b))
    assert.ok(notes.every(m=>Number.isInteger(m)&&m>=0&&m<128))
    if (word!=='timbre'&&word!=='frequency') assert.equal(voice,undefined)
    return notes.map((n,i)=>nameOf(n,names[i])).join('+')
  }).join(' ')
  if (!root) assert.equal(score,examples[word][Number(alt)]??examples[word][0])
  const names=columns.map(c=>c.names[0]), notes=columns.map(c=>c.notes[0])
  const n=notes[0]
  switch (word) {
    case 'note-name':
      assert.deepEqual(names,[...scale,title])
      assert.equal(n,60+root)
      assert.deepEqual(notes.slice(1).map((m,i)=>m-notes[i]),[2,2,1,2,2,2,1])
      break
    case 'sharp':
    case 'flat':
    case 'natural': {
      const rising=word==='sharp'||(word==='natural'&&alt)
      assert.deepEqual(notes,[n,n+(rising?1:-1)])
      const [plain,marked]=word==='natural'?names.toReversed():names
      assert.match(plain,/^[A-G]$/)
      assert.equal(marked,plain+((word==='flat'||(word==='natural'&&alt))?'♭':'♯'))
      break
    }
    case 'accidental':
      assert.deepEqual(notes,[n,n,n-changed])
      assert.equal(names[0],names[1])
      assert.equal(names[1][0],names[2][0])
      assert.ok(scale.includes(names[2]))
      assert.ok(!scale.some(name=>pitch(name)===n%12))
      assert.equal(written(names[0])-written(names[2]),changed)
      break
    case 'enharmonic':
      assert.deepEqual(notes,[n,n])
      assert.match(names[0],/♯$/)
      assert.match(names[1],/♭$/)
      assert.notEqual(names[0][0],names[1][0])
      if (!root) assert.deepEqual(s.keys,['G','D♭'])
      for (const [i,name] of names.entries())
        assert.ok(scales.find(row=>row[0]===s.keys[i]).includes(name))
      break
    case 'chromatic':
      assert.equal(n,60+root+(alt?12:0))
      assert.deepEqual(notes,Array.from({length:13},(_,i)=>n+i*changed))
      assert.equal(names[0],title)
      assert.equal(names.at(-1),title)
      for (const name of names.slice(1,-1)) assert.doesNotMatch(name,alt?/♯/:/♭/)
      break
    case 'octave-number':
      if (alt) {
        const expected=[...'BCD'].map(l=>scale.find(n=>n[0]===l))
        assert.equal(score,expected[0]+'3 '+expected[1]+'4 '+expected[2]+'4')
      } else {
        assert.deepEqual(names,[scale[2],scale[2],scale[2]])
        assert.deepEqual(notes,[40+root,52+root,64+root])
      }
      break
    case 'register':
      assert.equal(columns.length,2)
      columns.forEach(({notes,names},i)=>{
        assert.deepEqual(names,[scale[2],scale[6],scale[4]])
        const bass=40+root+12*i
        assert.deepEqual(notes,[bass,bass+7,bass+15])
      })
      break
    case 'frequency':
    case 'timbre': {
      const hz=word==='frequency'
      assert.deepEqual(names,[scale[5],scale[5]])
      assert.deepEqual(notes,[root+(hz?57:69),root+69])
      assert.deepEqual(columns.map(c=>c.voice),hz?['pure','pure']:['neck','bridge'])
      assert.match(answer,hz?/A4.*440 Hz/:/ideal string/)
      break
    }
  }
}
assert.deepEqual(words,Object.keys(examples))
assert.throws(()=>study('pitch'),RangeError)
let cases=0, pitches=0, caught=0
for (const [root,scale] of scales.entries()) {
  const tonic=scale[0].replace('♯','s').replace('♭','b')
  const questions=new Set()
  for (const word of words) {
    for (const alt of examples[word].length===2?[false,true]:[false]) {
      const s=study(word,tonic,alt)
      if (!root&&!alt) assert.deepEqual(s,study(word))
      const validate=x=>check(x,word,root,alt)
      validate(s)
      cases++
      if (!alt) questions.add(s.question)
      const bad=x=>{assert.throws(()=>validate(x),assert.AssertionError);caught++}
      for (const [i,c] of s.columns.entries()) {
        const corrupt=patch=>bad({...s,columns:s.columns.with(i,{...c,...patch})})
        c.notes.forEach((m,j)=>{
          pitches++
          corrupt({notes:c.notes.with(j,m+1)})
          corrupt({names:c.names.with(j,c.names[j].length===1?c.names[j]+'♭':c.names[j][0])})
        })
        if (c.voice) corrupt({voice:c.voice==='pure'?'neck':'pure'})
      }
      if (word==='accidental') bad({...s,columns:[s.columns[0],s.columns[2],s.columns[2]]})
      if (word==='octave-number') bad({...s,columns:s.columns.map(c=>({...c,notes:[c.notes[0]+12]}))})
    }
  }
  assert.equal(questions.size,words.length)
}
console.log(cases,'pitch studies in 12 keys,',pitches,'written pitches,',caught,'faults caught')
// The page can inherit these three spellings from the neck as well.
const carried = [
  ['Cs',1,'C♯ D♯ E♯ F♯ G♯ A♯ B♯'],
  ['Gb',6,'G♭ A♭ B♭ C♭ D♭ E♭ F'],
  ['Cb',11,'C♭ D♭ E♭ F♭ G♭ A♭ B♭']
]
let extra=0
for (const [tonic,root,scale] of carried) for (const word of words) {
  for (const alt of examples[word].length===2?[false,true]:[false]) {
    check(study(word,tonic,alt),word,root,alt,scale.split(' '))
    extra++
  }
}
assert.equal(study('accidental','Cs').columns[0].names[0],'F𝄪')
assert.equal(study('accidental','Cb',true).columns[0].names[0],'B𝄫')
console.log(extra,'more studies in C♯, G♭ and C♭ passed')
