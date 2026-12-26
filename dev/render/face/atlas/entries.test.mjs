// node atlas/entries.test.mjs — independently spell each key by letters,
// derive the chord sets by thirds and recover every fret from the peg names.
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'

const { model, 'atlas/entries': { changes, example, fingering },
  'line/music': { arrange, passage, score } } = await engines.load('model', 'atlas/entries', 'line/music')
const keys = ['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B']
const ascii = s => s.replace('♭', 'b').replace('♯', 's')
const pc = s => ('C D EF G A B'.indexOf(s[0]) + 12 + (s[1] === '♭' ? -1 : s[1] === '♯' ? 1 : 0)) % 12
const count = { keys: 0, rigs: 0, frets: 0, landings: 0, outOfRange: 0, planted: 0 }
function fault(check) {
  assert.throws(check, assert.AssertionError)
  count.planted++
}
function scale(home) {
  const letters = 'CDEFGAB', i = letters.indexOf(keys[home][0])
  return [0,2,4,5,7,9,11].map((up,j) => {
    const l = letters[(i+j)%7]
    return l + ['♭','','♯'][(home + up - pc(l) + 13) % 12]
  })
}
const rigs = IntervalInstruments.TUNINGS.flatMap(({ instrument, id, starts, notes }) =>
  [0, 5, 9].flatMap(capo => ['right','left'].map(hand => {
    const it = model.instrument(model.clean({ inst: instrument, tuning: id, capo, hand }))
    const open = notes.map((s,i) => 12*(1+Number(s.at(-1))) + pc(s) - starts[i])
    return { it, open, starts, capo }
  })))
function fret({it, open, starts, capo}, {s,f,midi}) {
  assert.ok(Number.isInteger(s) && s>=0 && s<it.n)
  assert.ok(Number.isInteger(f) && f>=Math.max(capo, starts[s]) && f<=it.frets)
  assert.equal(midi, open[s]+f)
}
function verifyLine(cols, triads, rig) {
  const notes = score(cols,true).events
  const plucks = notes.filter(e=>e.k==='pluck')
  assert.equal(plucks.length,4)
  cols.forEach(({p},i)=>{
    fret(rig,p)
    assert.equal(p.midi,plucks[i].n)
    assert.ok(triads[i].includes(p.midi%12))
    const voices = notes.filter(e=>e.k==='on' && e.t>=i*1.6 && e.t<(i+1)*1.6)
    assert.deepEqual(new Set([p.midi%12,...voices.map(e=>e.n%12)]),new Set(triads[i]))
  })
}
for (const [h,home] of keys.entries()) {
  count.keys++
  const a=scale(h), b=scale((h+2)%12)
  const key = {home: 'FCGDAEB'.indexOf(home[0])-1+(home.includes('♭')?-7:home.includes('♯')?7:0),slot:1}
  const line = passage(changes(ascii(home))), degrees = [3,4,5,4]
  assert.deepEqual(line.map(({c})=>c.name), degrees.map(i=>a[i]+(i===5?'m':'')))
  const triads=degrees.map(i=>[0,2,4].map(j=>pc(a[(i+j)%7])))
  for (const rig of rigs) {
    count.rigs++
    const played=arrange(rig.it,line)
    verifyLine(played,triads,rig)
    assert.notEqual(played[0].p.midi, played[1].p.midi)
    count.landings+=4
    if (rig===rigs[0]) {
      const bad=structuredClone(played)
      bad[1].p={...bad[0].p}
      fault(()=>verifyLine(bad,triads,rig))
    }
  }
  for (const diatonic of [true,false]) {
    const ask=example(key,diatonic,false), show=example(ask.target,diatonic,true)
    const wanted=diatonic?[a[1],a[3],a[5]]:[b[0],b[2],b[1]]
    const check=e=>assert.deepEqual(e.notes.map(n=>n.name),wanted)
    check(show)
    assert.equal(ask.answer.name,wanted[1])
    assert.equal(pc(ask.other),(pc(wanted[1])+1)%12)
    assert.ok(!ask.notes.some(n=>n.name===ask.answer.name))
    fault(()=>check({...show,notes:[show.notes[0],ask.notes[0],show.notes[2]]}))
    for (const e of [ask,show]) {
      const pitches=diatonic ? e===ask ? [2,9] : [2,5,9,2,6,9] : [0,4,2,2,6,4]
      for (const rig of rigs) {
        const notes=fingering(rig.it,e.pc,e.offsets)
        if (!notes) {
          // Prove no register exists on the instrument. No guessed octave.
          const possible = rig.open.flatMap((n,s)=>Array.from({length:rig.it.frets+1},(_,f)=>
            f>=Math.max(rig.starts[s],rig.capo)?n+f:null)).filter(n=>n!=null)
          assert.ok(!possible.some(n=>n%12===(h+pitches[0])%12 && pitches.every(d=>possible.includes(n+d-pitches[0]))))
          count.outOfRange++
          continue
        }
        const checkPitch = ns => {
          ns.forEach(p=>fret(rig,p))
          assert.deepEqual(ns.map(p=>p.midi%12),pitches.map(d=>(h+d)%12))
          assert.deepEqual(ns.map(p=>p.midi-ns[0].midi),pitches.map(d=>d-pitches[0]))
        }
        checkPitch(notes)
        count.frets+=notes.length
        if (rig===rigs[0]) {
          fault(()=>checkPitch([{...notes[0], f:notes[0].f+1},...notes.slice(1)]))
          fault(()=>checkPitch([{...notes[0], midi:notes[0].midi+12},...notes.slice(1)]))
        }
      }
    }
  }
}
console.log(count)
