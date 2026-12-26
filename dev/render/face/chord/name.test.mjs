// node chord/name.test.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { identify, spell } from './name.js'
const { kit, 'view-chords':book } = await createRequire(import.meta.url)('../tools/engines.cjs').load('view-chords')

// Start with notes sung up from the root. No imports from the matcher or
// from the chord book supply the intervals in this list.
const voicings = {
  '':[0,4,7], m:[0,3,7], 5:[0,7], sus2:[0,2,7], sus4:[0,5,7], '°':[0,3,6], '+':[0,4,8],
  6:[0,4,7,9], m6:[0,3,7,9], 7:[0,4,7,10], m7:[0,3,7,10], maj7:[0,4,7,11],
  'm(maj7)':[0,3,7,11], 'm7♭5':[0,3,6,10], '°7':[0,3,6,9], '7♯5':[0,4,8,10],
  '7sus4':[0,5,7,10], add9:[0,4,7,14], 'm(add9)':[0,3,7,14], '6/9':[0,4,7,9,14],
  9:[0,4,7,10,14], maj9:[0,4,7,11,14], m9:[0,3,7,10,14], '7♭9':[0,4,7,10,13], '7♯9':[0,4,7,10,15]
}
const keys = 'C Db D Eb E F Fs G Ab A Bb B'.split(' ')
const pitch = name => {
  assert.match(name,/^[A-G][♭♯𝄫𝄪]?$/u)
  const diff = {'♭':-1,'♯':1,'𝄫':-2,'𝄪':2}
  return ('C D EF G A B'.indexOf(name[0])+12+(diff[name.slice(1)]??0))%12
}
let runs = 0, notes = 0, faults = 0
// Read every proposed symbol back with Interval's original parser. An
// alternative must describe the very same pitches, down to the bass.
function verify(midi, result) {
  assert.deepEqual(result.labels.map(pitch), midi.map(m=>m%12))
  assert.equal(result.degrees.length,midi.length)
  if (result.root==null) return
  const low=Math.min(...midi)%12
  for (const name of [result.name,result.other].filter(Boolean)) {
    const c = book.read(name)
    assert(c, name)
    assert.equal(c.bass?.pc ?? c.pc,low,name)
    for (const q of c.tones) if (q.role!=='5') assert(midi.some(m=>m%12===q.pc),name)
    for (const m of midi) assert(c.by.has(m%12),name)
    if (name===result.name) {
      assert.equal(result.root,c.pc)
      midi.forEach((m,i)=>{
        const q=c.by.get(m%12)
        assert.equal(q.name,result.labels[i],name)
        assert.equal(q.guest ? 'Bass' : q.role,result.degrees[i],name)
      })
    }
  }
}
function check(midi,root,key) {
  const a=identify(midi,root,key)
  verify(midi,a)
  notes+=midi.length
  runs++
  return a
}
function plant(midi,a) {
  const wrongNote = keys[(midi[0]+1)%12].replace('s','♯').replace('b','♭')
  for(const bad of [
    {name:a.name==='C' ? 'Cm' : 'C'}, {root:(a.root+1)%12},
    {labels:[wrongNote,...a.labels.slice(1)]}, {degrees:['♭9',...a.degrees.slice(1)]}
  ]) {
    assert.throws(()=>verify(midi,{...a,...bad}),assert.AssertionError)
    faults++
  }
}
for (const [root,key] of keys.entries()) {
  const home=kit.makeKey(key,'major')
  for (let p=0;p<12;p++) assert.equal(spell(p,key),kit.nameOf(home,p))
  const name=kit.show(home.tonic)
  for (const [kind,steps] of Object.entries(voicings)) {
    const midi=steps.map(n=>48+root+n)
    const got=check(midi,root,key)
    assert.equal(got.name,name+kind)
    assert.equal(got.root,root)
    plant(midi,got)
    // Invert, spread, double, bend by one fret in either direction, omit a voice.
    for (const [i,m] of midi.entries()) {
      for (const change of [12,-12,1,-1,null]) {
        const edited=midi.toSpliced(i,1,...change===null ? [] : [m+change]).sort((a,b)=>a-b)
        check(edited,root,key)
      }
      const doubled=check([...midi,m+12],root,key)
      assert.equal(doubled.name,got.name)
      assert.equal(doubled.labels.at(-1),got.labels[i])
    }
  }
  const tonic=48+root
  const fifth=spell(root+7,key)
  const turned=check([tonic+7,tonic+12],root,key)
  assert.equal(turned.name,name+'5/'+fifth)
  assert.match(turned.why,/fourth/)
  assert.equal(check([tonic+4,tonic+7,tonic+12],root,key).name,name+'/'+spell(root+4,key))
  const sixth=spell(root+9,key)
  const a=check([tonic,tonic+4,tonic+7,tonic+9],(root+9)%12,key)
  const b=check([tonic-3,tonic,tonic+4,tonic+7],root,key)
  assert.deepEqual([a.name,a.other,b.name,b.other],[name+'6',sixth+'m7/'+name,sixth+'m7',name+'6/'+sixth])
  const shell=check([tonic,tonic+4,tonic+10],root,key)
  assert.equal(shell.name,name+'7')
  assert.match(shell.why,/fifth/)
  const guide=check([tonic+4,tonic+10],root,key)
  assert.equal(guide.root,null)
  assert.ok(guide.why.includes(name+'7'))
  assert.deepEqual(guide.degrees,['3','♭7'])
  assert.equal(check([tonic,tonic+7,tonic+10],root,key).root,null)
}
// Every set of pitch classes, including silence. Every complete chord the
// original decoder could read must remain nameable.
for (let mask=0;mask<4096;mask++) {
  const midi=Array.from({length:12},(_,n)=>48+n).filter((m,i)=>mask & 2**i)
  const a=check(midi,0,'C')
  const exact=IntervalChords.identifyChords(midi,{limit:12}).filter(q=>q.exact)
  if (exact.length && exact.some(q=>!['11','m11','13'].includes(book.read(q.symbol).q.id)))
    assert.notEqual(a.root,null)
}
assert.equal(check([38,48,52,55],0,'C').name,'C/D')
assert.equal(check([47,50,55],7,'C').name,'G/B')
assert.equal(check([48,52],0,'C').name,'Dyad')
assert.equal(check([52],0,'C').name,'E')
assert.equal(check([48,60],0,'C').root,null)
assert.deepEqual(check([54,58,61,65],6,'Fs').labels,['F♯','A♯','C♯','E♯'])
// Independent C readings of the 21 starting pairs, then spell every root
// and bass as a scale degree in each of the twelve keys.
const {example,words} = await import('./examples.js')
const starts = [
  'Em C/E','C5 C','C5 C5/G','C Dyad','C Cadd9','Am7 C6','C Cmaj7','Dm Dm7',
  'Am Am/E','F/C F','Dm Dm/F','G G/B','C C','Am Am','Cmaj7/G Cmaj7','G7 G7',
  'C/G D/A','C C','E F','Dyad Dyad','Am Am'
]
assert.equal(words.length,starts.length)
for (const key of keys) {
  const scale=kit.makeKey(key,'major').degrees.map(q=>kit.show(q.sp))
  const transpose=s=>s==='Dyad' ? s : s.replace(/[A-G]/g,c=>scale['CDEFGAB'.indexOf(c)])
  for(const [i,word] of words.entries()) {
    const {a,b}=example(word,key)
    const pair=[a,b].map(v=>check(v.notes,v.root,key).name)
    assert.deepEqual(pair,starts[i].split(' ').map(transpose),key+' '+word)
  }
}
console.log(runs,'voicings and edits,',notes,'notes,',faults,'planted failures caught')
