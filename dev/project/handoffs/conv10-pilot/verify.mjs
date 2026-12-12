// Run from the Interval root. Only --preview writes, exclusively into a new temporary copy.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {parseCorpusMarkdown} from '../../../corpus/markdown.mjs'
import {validateParsedItem} from '../../../corpus/store.mjs'
import {analyzeVoicing} from '../../../corpus/theory.mjs'
const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here,'../../../..')
const read = p => fs.readFileSync(p,'utf8')
const json = p => JSON.parse(read(p))
const files = ['examples/u14-answer.md','readings/u14.md','collections/uke-mastery-path.md']
const items = files.map(f => parseCorpusMarkdown(read(path.join(here,f)),{filePath:f,root}))
const [fig,lesson,shelf] = items
const ex = fig.example
assert.equal(ex.id,'u14-answer')
assert.equal(lesson.reading.id,'u14')
assert.equal(shelf.collection.id,'uke-mastery-path')
assert.deepEqual(shelf.collection.items,['u14'])
for (const item of items) {
  const res = validateParsedItem(item,{root,extraExamples:[ex.id],extraReadings:['u14']})
  assert.ok(res.ok,res.errors.join('\n'))
  console.log(res.id, res.wordCount || '', ...res.warnings)
}
assert.equal(lesson.reading.blocks[1].example,ex.id)
assert.equal(lesson.reading.blocks.filter(b=>b.t==='check').length,1)
const setups = {high:[69,64,60,67],low:[69,64,60,55],baritone:[64,59,55,50],d:[71,66,62,69]}
assert.equal(ex.variants.length,8)
for (const [reg,tuning] of Object.entries(setups)) {
  for(const [id,end] of [['room',[0,0,0,3]],['close',[5,4,3,3]]]){
    const v=ex.variants.find(x=>x.id===id+'-'+reg)
    assert.equal(v.register,reg)
    assert.deepEqual(v.setup.tuning,tuning)
    const grip=frets=>frets.map((f,i)=>[4-i,f])
    const contacts=[...grip([0,0,0,3]),[1,3],[1,2],[1,0],...grip(end)]
    assert.deepEqual(v.score.map(e=>[e.contact.string,e.contact.fret]),contacts)
    assert.deepEqual(v.score.map(e=>e.midi),contacts.map(([s,f])=>tuning[s-1]+f))
    assert.ok(v.score.every((e,i)=>e.length>0 && (!i||e.at>=v.score[i-1].at)))
  }
}
const pcs = contacts => {
  const result=analyzeVoicing({contacts,tuning:'ukuleleHighG'},root)
  assert.ok(result.ok)
  return [...new Set(result.notes.map(n=>n.midi%12))].sort((a,b)=>a-b)
}
const gripPC=frets=>pcs(frets.map((f,i)=>[4-i,f]))
for (const g of [[0,0,0,3],[5,4,3,3],[5,7,8,7],[9,7,8,7],[12,12,12,10]]) assert.deepEqual(gripPC(g),[0,4,7])
assert.deepEqual(gripPC([9,8,8,7]),[0,4,8])
assert.deepEqual(gripPC([9,9,8,10]),[0,4,7,9])
console.log('PASS • 3 linked files, 8 variants, 88 events, 5 C major shapes, 2 negative controls')
if (process.argv.includes('--preview')) {
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'interval-u14-'))
  console.log('Preview directory',out)
  const layer='dev/content/layers/corpus.json'
  const original=json(path.join(root,layer))
  const idx=json(path.join(root,'content.json'))
  const text=json(path.join(root,'content-text.json'))
  assert.ok(!idx.readings.some(x=>x.id==='u14') && !text.examples[ex.id] && !idx.collections.some(x=>x.id===shelf.collection.id),'Pilot ID already present')
  const copy=(a,b=a)=>fs.cpSync(path.join(root,a),path.join(out,b),{recursive:true,filter:f=>!fs.lstatSync(f).isSymbolicLink()})
  for (const f of ['dev/content','dev/src','dev/tools/build_node.mjs']) copy(f)
  for (const f of fs.readdirSync(path.join(root,'dev/corpus'))) if (f.endsWith('.mjs')) copy('dev/corpus/'+f)
  for (const f of fs.readdirSync(root)) if (/^[a-z0-9-]+\.(js|json|html|css)$/i.test(f)) copy(f)
  for (const f of files) copy(path.relative(root,path.join(here,f)),'dev/corpus/src/'+f)
  const node=(...args)=>execFileSync(process.execPath,args,{cwd:out,stdio:'inherit',env:{...process.env,npm_config_offline:'true'}})
  node('dev/corpus/cli.mjs','lint')
  node('dev/corpus/cli.mjs','build','--dry-run')
  // Overlay only these three objects. Never call the replacing corpus writer.
  const merged={...original,readings:[...original.readings,lesson.reading],collections:[...original.collections,shelf.collection],
    examples:{...original.examples,[ex.id]:ex}}
  fs.writeFileSync(path.join(out,layer),JSON.stringify(merged,null,2)+'\n')
  node('dev/tools/build_node.mjs','build')
  node('dev/tools/build_node.mjs','check')
  const after=json(path.join(out,'content.json')), bodies=json(path.join(out,'content-text.json'))
  assert.deepEqual(after.readings.filter(r=>r.id!=='u14'),idx.readings)
  assert.deepEqual(after.collections.filter(r=>r.id!==shelf.collection.id),idx.collections)
  assert.equal(after.readings.length,idx.readings.length+1)
  assert.deepEqual(after.collections.find(r=>r.id===shelf.collection.id),shelf.collection)
  assert.deepEqual(bodies.bodies.u14.blocks,lesson.reading.blocks)
  assert.deepEqual(bodies.examples[ex.id],JSON.parse(JSON.stringify(ex)))
  delete bodies.bodies.u14
  delete bodies.examples[ex.id]
  assert.deepEqual(bodies,text)
  assert.deepEqual(json(path.join(root,layer)),original)
  console.log('PASS •',idx.readings.length,'existing readings preserved, all prior bodies, examples and collections equal. Preview only.')
}
