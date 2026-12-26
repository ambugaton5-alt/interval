import assert from 'node:assert/strict'
import { pictures, keys } from './index.js'
import { choices, question, answerId } from './first-questions.js'

// Read the answer from the sound, independently of drawing order and role.
function listen(id, p) {
  const times = [...new Set(p.play.map(n => n.t))].sort((a,b) => a-b)
  const notes = times.map(t => p.play.filter(n => n.t === t).sort((a,b) => a.midi-b.midi))
  const top = i => notes[i].at(-1), low = i => notes[i][0]
  const step = (a,b) => b.midi - a.midi
  const same = (a,b) => a.length === b.length && a.every(n => b.includes(n))
  switch (id) {
    case 'cadences': {
      const rise = [1,3,5,7].flatMap(i => step(top(i-1),top(i)) === 1 ? [(i+1)/2] : [])
      return [rise.join(' and '), top(7)]
    }
    case 'secondary':
      assert.equal(step(top(1),top(2)),1)
      return [top(1).name,top(1)]
    case 'borrowed':
      assert.equal(step(notes[0][1],notes[1][1]),-1)
      return [notes[1][1].name,notes[1][1]]
    case 'tritone':
      assert.notEqual(notes[0][1].name,notes[1][1].name)
      return [notes[0].slice(1).every((n,i) => n.midi === notes[1][i+1].midi) ? 'Both' : 'One',notes[1][1]]
    case 'guides':
      assert.equal(step(top(0),top(1)),0)
      assert.equal(step(notes[0][1],notes[1][1]),-1)
      return ['Lower',notes[1][1]]
    case 'bass': {
      const line = i => [0,1,2,3].map(j => low(4*i+j).midi)
      assert.deepEqual(line(0),line(2))
      assert.notDeepEqual(line(0),line(1))
      return ['1 and 3',low(10)]
    }
    case 'pedal': {
      const missing = notes.filter(([bass,...triad]) => triad.every(n => n.midi%12 !== bass.midi%12))
      assert.equal(missing.length,1)
      return [missing[0].at(-1).name+' major',missing[0][0]]
    }
    case 'minors': {
      const row = i => notes.slice(i*8,i*8+7).map(([n]) => n.name)
      assert(same(row(0),row(1)) && !same(row(1),row(2)))
      return [low(7).name+' minor',low(7)]
    }
    case 'motif':
      for (let i=0; i<4; i++) assert.equal(step(low(i),low(i+4)),2)
      assert.notEqual(step(low(3),low(11)),2)
      assert.match(p.answer,/^The first repeat is a sequence\./)
      return ['First repeat',low(4)]
    case 'target':
      assert.deepEqual([step(top(5),top(3)),step(top(5),top(4))],[2,-1])
      return [top(3).name+' then '+top(4).name,top(3)]
    case 'form': {
      const pair = i => [low(i).midi,low(i+1).midi].join()
      return [[0,2,4,6].map(i => pair(i) === pair(0) ? 'A' : 'B').join(''),low(6)]
    }
    case 'overtones': {
      const hz = n => 440*2**((n.midi-69)/12)
      assert(Math.abs(3*hz(low(0))-2*hz(top(0))) < 2)
      assert(Math.abs(3*hz(low(1))-2*hz(top(1))) > 2)
      assert.match(p.answer,/^The first pair is a perfect fifth\./)
      return ['First pair',top(0)]
    }
  }
}

let faults = 0, pages = 0, options = 0
for (const [id,make] of Object.entries(pictures)) {
  const positions = new Set()
  const chronological = id==='motif' || id==='overtones'
  for (const key of keys) {
    const p = make(key), [text,note] = listen(id,p)
    const page = { ask:question(id,p), list:choices(id,p), focus:answerId(id,p) }
    const check = ({ask,list,focus}) => {
      if (id==='overtones') {
        assert.equal(ask,'Which pair of notes sounds smoother?')
        assert.deepEqual(list.map(c=>c.text),['First pair','Second pair'])
      }
      if (id==='motif') assert.deepEqual(list.map(c=>c.text),['First repeat','Second repeat'])
      assert(ask.length <= 64 && ask.endsWith('?') && !ask.includes(text))
      assert([2,3].includes(list.length))
      assert.equal(new Set(list.map(c => c.text)).size,list.length)
      assert(list.every(c => c.text.length && c.text.length <= 16 && typeof c.right==='boolean'))
      assert.deepEqual(list.filter(c => c.right),[{text,right:true}])
      assert.equal(focus,note.id)
      assert.equal(p.pieces[focus].midi,note.midi)
    }
    for (const plant of [
      ...(chronological ? [a => a.list.reverse()] : []),
      a => { a.ask = text+'?' },
      a => { a.list[0].text = a.list[1].text },
      a => { a.list.forEach(c => { c.right = true }) },
      a => { a.list.forEach(c => { c.right = !c.right }) },
      a => { a.focus = (a.focus+1)%p.pieces.length }
    ]) {
      const bad = structuredClone(page)
      plant(bad)
      assert.throws(() => check(bad),assert.AssertionError)
      faults++
    }
    check(page)
    assert.deepEqual(p,make(key))
    assert.deepEqual(choices(id,p),page.list)
    positions.add(page.list.findIndex(c => c.right))
    pages++
    options+=page.list.length
  }
  if (chronological) assert.deepEqual([...positions],[0])
  else assert.equal(positions.size,choices(id,make()).length)
}
console.log({pages,options,faults})
