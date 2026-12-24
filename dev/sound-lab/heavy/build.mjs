import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {importGuitar} from '../amplified/import.mjs';
import {decode} from '../live/decode.mjs';
import {arrange} from './score.mjs';
const root='dev/sound-lab/out/06/',folder=root+'heavy/';
mkdirSync(folder,{recursive:true});
const data=readFileSync(root+'bank.json');
assert.equal(createHash('sha256').update(data).digest('hex'),JSON.parse(readFileSync(root+'results.json')).inputs['bank.json']);
const sg=importGuitar().map(s=>{
  const b=Buffer.from(s.left,'base64');
  return {...s,left:new Float32Array(b.buffer,b.byteOffset,b.length/4)};
});
const bank=arrange(decode(JSON.parse(data)),sg);
let bytes=0;
function encode(x){
  let peak=0;
  for(const v of x)peak=Math.max(peak,Math.abs(v));
  assert.ok(Number.isFinite(peak));
  const scale=peak/32767||1;
  const b=Buffer.alloc(x.length*2);
  bytes+=x.byteLength;
  for(let i=0;i<x.length;i++)b.writeInt16LE(Math.round(x[i]/scale),2*i);
  return {scale,data:b.toString('base64')};
}
bank.room=bank.room.map(encode);
for(const s of bank.samples){
  s.left=encode(s.left);
  if(s.right)s.right=encode(s.right);
}
writeFileSync(folder+'bank.json',JSON.stringify(bank));
console.log({samples:bank.samples.length,commands:bank.commands.length,bytes});
