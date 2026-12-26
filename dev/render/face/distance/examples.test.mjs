// Transpose a written score around the circle of fifths. No call to the
// app's interval namer, inversion routine or sharp/flat preference.
import assert from 'node:assert/strict'
import { words, lesson } from './examples.js'

// Upper notes when the low note is C. + marks a second octave.
const score = {
  interval:['F'],
  'interval-quality':['G♯','A♭'],
  'minor-third':['E♭','E'],
  'major-third':['E','E♭'],
  fifth:['G♭','G'],
  'perfect-fifth':['G','G♯'],
  sixth:['A','A♭'],
  seventh:['B♭','B'],
  'compound-interval':['E+','E'],
  'interval-inversion':['A♭'],
  'melodic-interval':['D']
}
const fifths = 'FCGDAEB', letters = 'CDEFGAB', keyboard = 'C D EF G A B'
const sign = {'𝄫':-2,'♭':-1,'':0,'♯':1,'𝄪':2}
const place = n => fifths.indexOf(n[0]) + 7*sign[n.slice(1)]
const pitch = n => keyboard.indexOf(n[0]) + sign[n.slice(1)]
function read(low,note) {
  const extra = Number(note.endsWith('+'))
  const at = place(note.replace('+','')) + place(low) - place('C')
  const high = fifths[(at+21)%7] + ['𝄫','♭','','♯','𝄪'][Math.floor(at/7)+2]
  const number = (letters.indexOf(high[0])-letters.indexOf(low[0])+7)%7 + 1 + 7*extra
  const steps = (pitch(high)-pitch(low)+12)%12 + 12*extra
  return { high, counts:{number,steps} }
}

assert.deepEqual(words,Object.keys(score))
assert.throws(()=>lesson('third'),RangeError)
for (const w of words) assert.deepEqual(lesson(w),lesson(w,'C'))

const noteName=/\b[A-G](?![a-z])(?:[♯♭𝄪𝄫])?/gu
let count=0, pairs=0, caught=0
const bad = fn => { assert.throws(fn,assert.AssertionError); caught++ }
const keys='C D♭ D E♭ E F F♯ G A♭ A B♭ B C♯ D♯ G♭ G♯ A♯'.split(' ')
for (const low of keys) {
  const openings=new Set(), questions=new Set()
  for (const w of words) {
    const x=lesson(w,low)
    const [main,alt]=score[w].map(note=>read(low,note))
    const validate = ({title,question,answer,number,steps,other,together}) => {
      assert.ok(title && answer && answer.length<=190)
      assert.match(question,/\?$/)
      assert.doesNotMatch(question+answer,/undefined|NaN|null/)
      assert.deepEqual({number,steps},main.counts)
      assert.deepEqual(other,alt?.counts??null)
      assert.equal(together,false)
      // Every written pitch in the prose must agree with the picture.
      // Test whole names, so that G cannot stand in for G sharp.
      const notes=(question+' '+answer).match(noteName)
      assert.deepEqual(new Set(notes),new Set([low,main.high,...(alt?[alt.high]:[])]))
    }
    validate(x)
    count++
    openings.add(x.number+','+x.steps)
    questions.add(x.question)
    if (alt) pairs++
    bad(()=>validate({...x,number:x.number+1}))
    bad(()=>validate({...x,steps:x.steps-1}))
    bad(()=>validate({...x,other:main.counts}))
    bad(()=>validate({...x,together:true}))
    const wrong = main.high.length===1 ? main.high+'♯' : main.high[0]
    const typo = str => str.replace(noteName,n=>n===main.high?wrong:n)
    bad(()=>validate({...x,question:typo(x.question),answer:typo(x.answer)}))
  }
  assert.equal(questions.size,words.length)
  assert.equal(openings.size,words.length)
}

const quality=lesson('interval-quality')
assert.equal(quality.steps,quality.other.steps)
assert.notEqual(quality.number,quality.other.number)
assert.match(quality.answer,/G♯.*augmented fifth.*A♭.*minor sixth/)
const inv=lesson('interval-inversion'), third=lesson('major-third')
assert.equal(inv.number+third.number,9)
assert.equal(inv.steps+third.steps,12)
assert.match(inv.answer,/major third/)
assert.match(lesson('melodic-interval').answer,/melodic.*harmonic/)
console.log(count,'interval studies,',pairs,'comparisons in',keys.length,'key spellings,',caught,'faults caught')
