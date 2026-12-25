import {writeFileSync} from 'node:fs'
import {find} from './find.mjs'
const data=find()
const {ideas,missing}=data
const rows=ideas.map(({examples,...head})=>{
  const fields=JSON.stringify(head).slice(0,-1)
  return '    '+fields+',"examples":[\n'+examples.map(e=>'      '+JSON.stringify(e)).join(',\n')+'\n    ]}'
})
const json='{\n  "ideas":[\n'+rows.join(',\n')+'\n  ],\n  "missing":'+JSON.stringify(missing,null,2)+'\n}\n'
writeFileSync(new URL('heard.json',import.meta.url),json)
console.log(ideas.length+' ideas · '+ideas.reduce((n,i)=>n+i.examples.length,0)+' passages · '+missing.length+' without a match')
console.log(missing.map(m=>m.id).join(', '))
