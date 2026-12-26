// Derive intervals by rotating whole and half steps. Derive spellings by
// counting letters from the key, independently of the app's degree labels.
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
const { bench, model, ideas, 'atlas/modes': {modes, study} } =
  await engines.load('bench','model','ideas','atlas/modes')
const scales = {
  major: ['2212221','major dorian phrygian lydian mixolydian minor locrian'],
  harmonicMinor: ['2122131','harmonicMinor locrianNatural6 ionianSharp5 dorianSharp4 phrygianDominant lydianSharp2 alteredFlatFlat7'],
  melodicMinor: ['2122221','melodicMinor dorianFlat2 lydianAugmented lydianDominant mixolydianFlat6 locrianNatural2 altered'],
  harmonicMajor: ['2212131','harmonicMajor dorianFlat5 phrygianFlat4 lydianFlat3 mixolydianFlat2 lydianAugmentedSharp2 locrianFlatFlat7']
}
const formulas = {}
for (const [pattern, names] of Object.values(scales)) {
  names.split(' ').forEach((id, j) => {
    const steps = [0]
    for (let k=0;k<6;k++) steps.push(steps[k] + Number(pattern[(j+k)%7]))
    formulas[id] = steps
  })
}
const keys = 'C Db D Eb E F Fs G Ab A Bb B'.split(' ')
const expected = { 'harmonic-minor':6, 'melodic-minor':2, 'phrygian-dominant':2,
  'lydian-dominant':6, 'altered-scale':3, 'parent-scale':6, 'colour-note':5,
  'scale-degree':4, 'degree-names':6 }
const spell = (root, k, d) => {
  const i = ('CDEFGAB'.indexOf(keys[root][0])+k)%7
  const a = (root+d-[0,2,4,5,7,9,11][i]+18)%12-6
  return 'CDEFGAB'[i] + ['𝄫','♭','','♯','𝄪'][a+2]
}
let faults=0, frets=0, questions=0
const wrong = f => { assert.throws(f,assert.AssertionError); faults++ }
for (const family of Object.keys(scales)) for (const r of bench.ruler(family)) {
  assert.deepEqual(r.steps,formulas[r.id])
  for (const [pc,tonic] of keys.entries()) {
    const terms = Object.keys(expected).filter(k=>modes[k]===r.id)
    if (family!=='major') terms.push(undefined)
    for (const term of terms) {
      const actual = study(term,tonic,r)
      assert.match(actual.question,/\?/)
      const check = a => {
        assert.deepEqual(a.names, formulas[r.id].map((d,k)=>spell(pc,k,d)))
        if (term) assert.deepEqual(a.keys,[expected[term]])
        if (a.same) return
        const base = formulas[term==='colour-note'?'minor':r.near.id]
        const deltas = formulas[r.id].map((d,k)=>d-base[k])
        assert.deepEqual(a.keys,deltas.flatMap((d,k)=>d?[k]:[]))
        for (const m of a.moves) {
          assert.deepEqual([m.from,m.to,m.old,m.now],[base[m.k],formulas[r.id][m.k],
            spell(pc,m.k,base[m.k]),a.names[m.k]])
        }
      }
      check(actual)
      wrong(()=>check({...actual,keys:[0]}))
      wrong(()=>check({...actual,names:actual.names.toReversed()}))
      questions++
      if (!term) continue
      for (const t of IntervalInstruments.TUNINGS) {
        const st=model.clean({inst:t.instrument,tuning:t.id,tonic,scale:r.id})
        const inst=model.instrument(st)
        const me=ideas.ideas({state:()=>st,instrument:()=>inst}).make('ruler',{term,tonic,seen:true})
        assert.equal(me.begin().scale,r.id)
        me.scene(st)
        const loose=me.loose({mm:x=>x,up:y=>y,pic:{y:0,h:200},u:1})
        const s=inst.n-1 // string may be any one with a full octave to spare
        const on=Math.floor(me.under[0]/32)
        assert.ok(on>=0 && on<=s)
        const valid = (q,j) => {
          const f=q.p[0], start=t.starts[on]
          assert.ok(f>=start && f<=inst.frets,t.id+' '+tonic+' '+f)
          assert.equal(q.midi,t.open[on]+f-start)
          assert.equal(q.midi-loose[0].midi, j===7 ? 12 : formulas[r.id][j])
          assert.equal(q.midi%12,(pc+(formulas[r.id][j]||0))%12)
        }
        loose.forEach(valid)
        wrong(()=>valid({...loose[1],p:[loose[1].p[0]+1,0]},1))
        frets+=loose.length
      }
    }
  }
}
console.log(questions,'questions,',frets,'ruler frets,',faults,'faults caught')
