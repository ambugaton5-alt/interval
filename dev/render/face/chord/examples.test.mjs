// Check the studies against actual guitar shapes, independently of both
// their pitch arrays and the hand solver. The last column gives the
// sounding note to follow in B, written in scientific pitch notation.
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
const { 'chord/examples':{words,example}, 'chord/name':{identify} } =
  await engines.load('chord/examples','chord/name')

const score = {
  root:                  ['xx200x','Em',     'xx201x','C/E',    'C4'],
  'major-chord':         ['x35xxx','C5',     'x320xx','C',      'E3'],
  'power-chord':         ['x35xxx','C5',     '33xxxx','C5/G',   'G2'],
  dyad:                  ['xxxx1x','C',      'xxxx10','Dyad',   'E4'],
  add9:                  ['x320xx','C',      'x3203x','Cadd9',  'D4'],
  'sixth-chord':         ['x05555','Am7',    'x35555','C6',     'C3'],
  'major-seventh-chord': ['x3201x','C',      'x3200x','Cmaj7',  'B3'],
  'minor-seventh-chord': ['xx0231','Dm',     'xx0211','Dm7',    'C4'],
  'bass-note':           ['x0221x','Am',     '00221x','Am/E',   'E2'],
  'root-position':       ['x332xx','F/C',    'xx321x','F',      'F3'],
  inversion:             ['x532xx','Dm',     'xx323x','Dm/F',   'F3'],
  'slash-chord':         ['3x000x','G',      'x2000x','G/B',    'B2'],
  voicing:               ['x320xx','C',      'x3x0x0','C',      'E4'],
  'close-voicing':       ['xx79x8','Am',     'xxx210','Am',     'C4'],
  'drop-2':              ['xx5500','Cmaj7/G','x3545x','Cmaj7',  'C3'],
  'shell-voicing':       ['3534xx','G7',     '3x34xx','G7',     'F3'],
  'chord-shape':         ['xx5553','C/G',    'xx7775','D/A',    'D4'],
  'open-chord':          ['87555x','C',      'x32010','C',      'G3'],
  'barre-chord':         ['022100','E',      '133211','F',      'F2'],
  'double-stop':         ['xxxx53','Dyad',   'xxxx53','Dyad',   'G4'],
  arpeggio:              ['x02210','Am',     'x02210','Am',     'A3']
}
assert.deepEqual(words,Object.keys(score))
assert.deepEqual(example('root'),example('root','C'))
assert.throws(()=>example('minor-chord'), RangeError)
const tuning = [40,45,50,55,59,64]
const white = 'C D EF G A B'
const pc = letter => white.indexOf(letter)
const midi = note => 12 * (1 + Number(note[1])) + pc(note[0])
const chord = (shape, shift) => [...shape].flatMap((f,i) => f==='x' ? [] :
  [tuning[i]+Number(f)+shift]).sort((a,b)=>a-b)
const keys = 'C Db D Eb E F Fs G Ab A Bb B'.split(' ')
const letters = white.replaceAll(' ','')
function transpose(name, key, shift) {
  if (name === 'Dyad') return name
  return name.replace(/[A-G]/g, n => {
    const letter = letters[(letters.indexOf(key[0])+letters.indexOf(n))%7]
    const delta = (pc(n)+shift-pc(letter)+18)%12-6
    return letter + ['𝄫','♭','','♯','𝄪'][delta+2]
  })
}

let studies=0, pitches=0, caught=0
function fault(fn) { assert.throws(fn, assert.AssertionError); caught++ }
for (const [shift,key] of keys.entries()) {
  const questions=new Set(), pairs=new Set()
  for (const term of words) {
    const x=example(term,key)
    const [from,first,to,last,hit]=score[term]
    assert.match(x.question,/\?$/)
    assert.doesNotMatch(x.question+x.answer,/undefined|NaN/)
    assert.ok(x.title && x.answer && x.answer.length<=230 && x.change)
    questions.add(x.question)
    pairs.add(JSON.stringify([x.a.notes,x.b.notes]))
    const validate = y => {
      for (const [s,tab,symbol] of [[y.a,from,first],[y.b,to,last]]) {
        const root = symbol==='Dyad' ? (term==='dyad' ? 'C' : 'E') : symbol[0]
        assert.deepEqual(s.notes,chord(tab,shift),term+' '+key)
        assert.equal(s.root,(pc(root)+shift)%12)
        const heard=identify(s.notes,s.root,key)
        assert.equal(heard.name,transpose(symbol,key,shift))
        if (heard.root!==null) assert.equal(heard.root,s.root)
        assert.ok(s.caption)
      }
      assert.equal(y.b.notes[y.focus],midi(hit)+shift)
      assert.equal(y.a.roll,term==='double-stop')
      assert.equal(y.b.roll,term==='arpeggio')
      const styles = {
        'drop-2':['any','fretted'], 'chord-shape':['fretted','fretted'], 'open-chord':['fretted','open'],
        'barre-chord':[shift?'barre':'open','barre'],
        'double-stop':['adjacent','adjacent'], 'power-chord':['adjacent','adjacent']
      }
      assert.deepEqual([y.a.style,y.b.style],styles[term]??['any','any'])
    }
    validate(x)
    studies++
    for (const id of ['a','b']) {
      const s=x[id]
      for (const i of s.notes.keys()) {
        pitches++
        const notes=s.notes.with(i,s.notes[i]+1)
        fault(()=>validate({...x,[id]:{...s,notes}}))
      }
      fault(()=>validate({...x,[id]:{...s,root:(s.root+1)%12}}))
      fault(()=>validate({...x,[id]:{...s,roll:!s.roll}}))
    }
    fault(()=>validate({...x,focus:(x.focus+1)%x.b.notes.length}))
  }
  assert.equal(questions.size,words.length)
  assert.equal(pairs.size,words.length)
}
console.log(studies,'chord studies,',pitches,'pitches from independent grips,',caught,'faults caught')
