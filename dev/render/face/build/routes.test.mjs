// Follow the actual program sessions as well as direct exercise bookmarks.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import engines from '../tools/engines.cjs'
const {addresses:{place}} = await engines.load('addresses')
const IL = {T:globalThis.IL.T}
for (const file of ['exercises','content']) {
  const src = readFileSync(new URL('../../../src/lenses/engine/'+file+'.js',import.meta.url),'utf8')
  const end = '})(IL);'
  runInNewContext(src.slice(0,src.indexOf(end)+end.length), {IL})
}
let checks = 0
function check(path, id, practice) {
  const expected = ['idea', id, practice]
  const verify = p => assert.deepEqual([p.go,p.id,!!p.practice], expected, path)
  const got = place(path)
  verify(got)
  assert.throws(()=>verify({...got,id:id==='line'?'build':'line'}))
  assert.throws(()=>verify({...got,practice:!practice}))
  checks++
}
for (const d of IL.Content.DEMOS.filter(x=>['D03','D08'].includes(x.id))) {
  const id = d.id==='D03'?'build':'line'
  assert.equal(IL.Ex.byId[d.follow].demo,d.id)
  for (const root of ['neck','fb','fretboard']) for (const page of ['lenses','explain'])
    for(const [i] of d.steps.entries()) check('#/'+root+'/'+page+'?demo='+d.id+'&amp;step='+i,id,false)
  const aliases = [d.follow]
  for (const p of IL.Content.PROGRAMS) p.sessions.forEach((s,i)=>{if(s.ex===d.follow)aliases.push(p.id+'.'+i)})
  for (const a of aliases) for (const root of ['practice','tools']) for (const dir of ['','area/','exercises/'])
    check('#/'+root+'/'+dir+'lens.'+a+'?fresh=1',id,true)
  assert.equal(place('#/library/'+d.follow).go,'lesson')
}
assert.equal(place('#/practice/build').id,'share')
assert.equal(place('#/practice/lens.E02').id,'places')
assert.equal(place('#/practice/lens.E090').go,'panel')
console.log(checks,'original routes,',2*checks,'misdirections caught')
