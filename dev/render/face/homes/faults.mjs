// Inject one wrong expression into a fresh Node loader. Never write a mutant
// over a source file. Require an assertion failure, not a crash or a timeout.
import {spawnSync} from 'node:child_process'
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'

const faults=[
  ['wrong fret','theory.js','tuning[string-1]+fret','tuning[string-1]+fret+1'],
  ['wrong letter','theory.js','spell(s.tonic,i,n)','spell(s.tonic,i+1,n)'],
  ['minor sixth in Dorian','theory.js',"'Dorian',[0,2,3,5,7,9,10]","'Dorian',[0,2,3,5,7,8,10]"],
  ['missing Lydian sharp','theory.js','accidental(n-natural[i])+(i+1)',"''+(i+1)"],
  ['wrong chord','theory.js',"dorian:[0,3,6,'major']","dorian:[0,4,6,'major']"],
  ['declared certainty','theory.js','shared:homes.every(h=>!h.out.length)','shared:false'],
  ['swapped roles','index.js',"h.degree.name,'change'","h.degree.name,'home'"],
  ['wrong local claim','index.js','is the \'+local','is the \'+"fifth"'],
  ['wrong neck','index.js','...k.target,name:k.tonic','...k.target,fret:1,name:k.tonic'],
  ['same bass twice','index.js','bass(s.homes[1-side].end,s.note.midi)','bass(s.homes[side].end,s.note.midi)'],
  ['resolution off by one','index.js','pluck(h.target,end','pluck({...h.target,midi:h.target.midi+1},end'],
  ['fresh attack','index.js','const play=[pluck(s.note,0,release','const play=[pluck(s.note,0,1),pluck(s.note,0,release']
]
const index=process.argv[2]
if(index!==undefined){
  const [,file,from,to]=faults[index]
  registerHooks({load(url,ctx,next){
    const original=next(url,ctx)
    if(url!==new URL(file,import.meta.url).href) return original
    const source=String(original.source)
    if(!source.includes(from)) throw Error('Fault missed its target')
    return {...original,source:source.replace(from,to)}
  }})
  await import('./proof.mjs')
}else{
  for (const [i,[fault]] of faults.entries()) {
    const r=spawnSync(process.execPath,[process.argv[1],String(i)],{encoding:'utf8',timeout:60000})
    assert.ok(r.status===1 && /ERR_ASSERTION/.test(r.stderr),fault+' undetected or crashed '+r.stderr)
    console.log('Rejected '+fault)
  }
}
